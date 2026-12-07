// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 10,
  "name": "Garden Reversal",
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
        -0.541861022407705,
        3.074883364375597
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
  "objects": [
    {
      "id": "garden-block",
      "type": "WoodenBlock",
      "position": [
        0.3,
        2.5
      ],
      "w": 0.7,
      "h": 0.32
    }
  ],
  "stars": [
    [
      1.61157,
      3.61851
    ],
    [
      3.759,
      4.25462
    ],
    [
      1.79233,
      3.59812
    ]
  ],
  "hint": "Đợi ruồi đu quay lại rồi mới thả xuống.",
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
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 170
      }
    ],
    "durationTicks": 198,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    -0.541861022407705,
    3.074883364375597
  ],
  "optimalCuts": 3,
  "special": true,
  "difficulty": "Easy"
};
