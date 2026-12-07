// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 2,
  "name": "Three Garden Stars",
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
        0.4,
        5.2
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.4,
        1.3277020580768117
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0.4,
        6.8
      ],
      "length": 1.6,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      0.4,
      4.46316
    ],
    [
      0.4,
      3.5604
    ],
    [
      0.4,
      2.68313
    ]
  ],
  "hint": "Ba sao nằm trên đường rơi. Hãy thả ruồi từ phía trên.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 49,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0.4,
    5.2
  ],
  "target": [
    0.4,
    1.3277020580768117
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Easy"
};
