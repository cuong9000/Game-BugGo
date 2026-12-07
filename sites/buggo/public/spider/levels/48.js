// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 48,
  "name": "Moving Royal Spider",
  "world": 5,
  "chapter": 5,
  "worldName": "Vương quốc côn trùng",
  "worldTone": "#e2a84b",
  "environment": "kingdom",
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
        -0.6829926373628298,
        1.341212117334865
      ],
      "motion": {
        "x": 0.9,
        "speed": 1.8
      }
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
  "hint": "Nhện đang di chuyển. Đón đúng thời điểm nó đi qua đường rơi.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 30
      }
    ],
    "durationTicks": 74,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    -0.6829926373628298,
    1.341212117334865
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Master"
};
