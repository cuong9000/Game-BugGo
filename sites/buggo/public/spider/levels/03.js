// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 3,
  "name": "Cut Together",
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
        0,
        1.341212117334865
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
      0,
      3.88929
    ],
    [
      0,
      3.14158
    ],
    [
      0,
      2.44488
    ]
  ],
  "hint": "Một lần vuốt ngang có thể cắt cả hai sợi tơ.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 0
      }
    ],
    "durationTicks": 44,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0,
    1.341212117334865
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Easy"
};
