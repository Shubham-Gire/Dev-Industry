export interface ProcessStageDef {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  equipment: string;
  description: string;
  // Station X position along the unified 3D production line
  x: number;
  // Camera keyframe when focusing on this stage
  camPos: [number, number, number];
  camTarget: [number, number, number];
  // Normalized progress range (0..1)
  rangeStart: number;
  rangeEnd: number;
}

export const LINE_STAGES: ProcessStageDef[] = [
  {
    id: 1,
    code: "01",
    title: "Raw Material Selection",
    shortTitle: "Raw Material",
    equipment: "Wire Rod Coils",
    description:
      "Heavy steel wire rod coils staged on feed cradles begin the continuous production line.",
    x: -15.6,
    camPos: [-18.2, 4.1, 8.6],
    camTarget: [-15.2, 1.5, 0],
    rangeStart: 0.0,
    rangeEnd: 0.14
  },
  {
    id: 2,
    code: "02",
    title: "Wire Drawing",
    shortTitle: "Wire Drawing",
    equipment: "SLM Drawing Lines (6 Listed)",
    description:
      "Driven drawing rollers and dies pull the steel rod smoothly down toward target stitching diameter.",
    x: -10.2,
    camPos: [-11.8, 3.3, 6.9],
    camTarget: [-10.2, 1.85, 0],
    rangeStart: 0.14,
    rangeEnd: 0.29
  },
  {
    id: 3,
    code: "03",
    title: "Galvanizing Process",
    shortTitle: "Galvanizing",
    equipment: "Hot-Dip GI Plant (2 × 100 ft Listed)",
    description:
      "The drawn wire passes through an enclosed hot-dip zinc coating bath for bright corrosion resistance.",
    x: -4.2,
    camPos: [-4.6, 4.0, 8.2],
    camTarget: [-4.2, 1.65, 0],
    rangeStart: 0.29,
    rangeEnd: 0.45
  },
  {
    id: 4,
    code: "04",
    title: "Wire Flattening",
    shortTitle: "Wire Flattening",
    equipment: "Flattening Mills (4 Listed)",
    description:
      "Precision multi-axis chrome rollers press round galvanized wire into a uniform flat rectangular ribbon.",
    x: 2.0,
    camPos: [2.4, 2.3, 5.8],
    camTarget: [2.0, 1.65, 0],
    rangeStart: 0.45,
    rangeEnd: 0.62
  },
  {
    id: 5,
    code: "05",
    title: "Precision Winding",
    shortTitle: "Precision Winding",
    equipment: "Re-Coiling Units (8 Listed)",
    description:
      "Flattened wire feeds cleanly onto the rotating industrial spool for balanced, tangle-free unwinding.",
    x: 7.4,
    camPos: [8.8, 3.4, 6.8],
    camTarget: [7.4, 1.75, 0],
    rangeStart: 0.62,
    rangeEnd: 0.77
  },
  {
    id: 6,
    code: "06",
    title: "Quality Inspection",
    shortTitle: "Quality Check",
    equipment: "In-House Testing Lab",
    description:
      "Finished wire passes optical and dimensional verification checks inside Devaa Industries’ testing setup.",
    x: 11.8,
    camPos: [12.3, 2.95, 5.4],
    camTarget: [11.8, 1.65, 0],
    rangeStart: 0.77,
    rangeEnd: 0.89
  },
  {
    id: 7,
    code: "07",
    title: "Finished Product",
    shortTitle: "Finished Coil",
    equipment: "Galvanized Flat Stitching Wire",
    description:
      "Completed coils stacked neatly on dispatch pallets, protected with moisture-proof multi-layer wrapping.",
    x: 16.0,
    camPos: [18.8, 4.1, 8.8],
    camTarget: [15.8, 1.5, 0],
    rangeStart: 0.89,
    rangeEnd: 1.0
  }
];

// Wide establishing & completion overview framing the entire 7-stage line
export const OVERVIEW_CAMERA = {
  pos: [0.3, 8.8, 33.0] as [number, number, number],
  target: [0.2, 1.7, 0] as [number, number, number]
};

export function getStageIndexForProgress(progress: number): number {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < LINE_STAGES.length; i++) {
    if (p <= LINE_STAGES[i].rangeEnd || i === LINE_STAGES.length - 1) {
      return i;
    }
  }
  return 0;
}
