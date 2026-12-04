export const roomWidth = 4.25;
export const roomDepth = 4.65;
export const roomHeight = 3.42;

export const houseRooms = [
  {
    id: "mouse-smash", x: -roomWidth, y: .38, level: 1,
    wall: 0xffd89d, floor: 0xf6c783, accent: 0xc56b32, color: "#b95e2d",
    end: [-.29, 1.69, 2.07], target: [.02, 1.01, -.65]
  },
  {
    id: "hungry-gecko", x: 0, y: .38, level: 1,
    wall: 0xaed4e0, floor: 0xc4dbe1, accent: 0x5d9acb, color: "#3275a5",
    end: [.16, 1.61, 2.21], target: [.188, 1.187, -.53]
  },
  {
    id: "ninja-cat", x: roomWidth, y: .38, level: 1,
    wall: 0xf9df91, floor: 0xf6d49d, accent: 0xc89440, color: "#a16b22",
    end: [.26, 1.68, 2.1], target: [.04, 1.01, -.64]
  },
  {
    id: "jumping-box", x: -roomWidth, y: .38 + roomHeight, level: 2,
    wall: 0xb8e1d7, floor: 0xc3ded4, accent: 0x4a9d90, color: "#33877c",
    end: [-.27, 1.64, 1.84], target: [0, .88, -.55]
  },
  {
    id: "crazy-fly", x: 0, y: .38 + roomHeight, level: 2,
    wall: 0xdac1e4, floor: 0xe9cada, accent: 0xa17dc0, color: "#8e64a8",
    end: [.04, 1.6, 1.85], target: [.081, 1.459, -.57]
  },
  {
    id: "ant-smash", x: roomWidth, y: .38 + roomHeight, level: 2,
    wall: 0xe8b67f, floor: 0xe7be8d, accent: 0xbb8051, color: "#996a45",
    end: [.34, 1.66, 1.88], target: [.06, 1.02, -.65]
  }
];
