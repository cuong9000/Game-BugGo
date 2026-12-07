// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 8,
  "name": "Three Threads",
  "world": 1,
  "chapter": 1,
  "worldName": "Khu vườn xanh",
  "worldTone": "#79b86b",
  "environment": "garden",
  "roundSeconds": 20,
  "gravity": [
    0,
    -10.8
  ],
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        0,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.128972848093955,
        1.299082369537844
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -2,
        6.25
      ],
      "length": 2.66,
      "type": "distance"
    },
    {
      "id": "middle",
      "body": "fly",
      "anchor": [
        0,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        2,
        6.25
      ],
      "length": 2.66,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      0.55091,
      4.01937
    ],
    [
      1.1884,
      3.36061
    ],
    [
      1.63876,
      2.53851
    ]
  ],
  "hint": "Cắt tơ trái và tơ giữa trước, giữ tơ phải để lấy đà.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "middle",
        "tick": 8
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 35
      }
    ],
    "durationTicks": 67,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    2.128972848093955,
    1.299082369537844
  ],
  "optimalCuts": 3,
  "special": false,
  "difficulty": "Easy"
};
