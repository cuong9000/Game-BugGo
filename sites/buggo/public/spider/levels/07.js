// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 7,
  "name": "Slippery Branch",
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
        -0.7,
        4.7
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.25817844564134,
        2.0490498915226727
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.7,
        6.5
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "branch",
      "type": "BranchPlatform",
      "position": [
        0,
        3
      ],
      "w": 2.7,
      "h": 0.2,
      "rotation": -0.32
    }
  ],
  "stars": [
    [
      -0.7,
      3.82531
    ],
    [
      0.00208,
      3.25225
    ],
    [
      1.04337,
      2.90718
    ]
  ],
  "hint": "Để ruồi trượt trên cành nghiêng rồi rơi tới nhện.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 92,
    "expectedEvents": [
      "platform:branch"
    ],
    "verifiedStars": 3
  },
  "prey": [
    -0.7,
    4.7
  ],
  "target": [
    2.25817844564134,
    2.0490498915226727
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Easy"
};
