import {Platform} from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';

export interface PickedJSONFile {
  uri: string;
  name: string;
  json: unknown;
}

export async function pickJSONFile(): Promise<PickedJSONFile | null> {
  try {
    const result = await DocumentPicker.pickSingle({
      type: [DocumentPicker.types.json, DocumentPicker.types.plainText],
      copyTo: 'cachesDirectory',
    });

    const uri = result.fileCopyUri ?? result.uri;
    const content = await RNFS.readFile(uri, 'utf8');
    const json = JSON.parse(content);

    return {
      uri,
      name: result.name ?? 'import.json',
      json,
    };
  } catch (error) {
    if (DocumentPicker.isCancel(error)) {
      return null;
    }
    throw error;
  }
}

export async function exportJSONFile(
  data: object,
  filename: string,
): Promise<void> {
  const safeName = filename.endsWith('.json') ? filename : `${filename}.json`;
  const path = `${RNFS.CachesDirectoryPath}/${safeName}`;
  const contents = JSON.stringify(data, null, 2);

  await RNFS.writeFile(path, contents, 'utf8');

  await Share.open({
    url: Platform.OS === 'android' ? `file://${path}` : path,
    type: 'application/json',
    filename: safeName,
    failOnCancel: false,
  });
}