import {create} from 'zustand';

interface ChartStoreState {
  revision: number;
  bumpRevision: () => void;
}

export const useChartStore = create<ChartStoreState>(set => ({
  revision: 0,
  bumpRevision: () => set(state => ({revision: state.revision + 1})),
}));