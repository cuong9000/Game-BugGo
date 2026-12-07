// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 9,
  "name": "Fence Window",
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
        0,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "fence-left",
      "type": "WoodenBlock",
      "position": [
        -1.5,
        2.7
      ],
      "w": 2.2,
      "h": 0.32
    },
    {
      "id": "fence-right",
      "type": "WoodenBlock",
      "position": [
        1.5,
        2.7
      ],
      "w": 2.2,
      "h": 0.32
    }
  ],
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
  "hint": "Đưa ruồi đi qua khe giữa hai thanh hàng rào.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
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
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Easy"
};
