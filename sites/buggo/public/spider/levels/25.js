// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 25,
  "name": "Turning Teeth",
  "world": 3,
  "chapter": 3,
  "worldName": "Nhà kho bỏ hoang",
  "worldTone": "#c58b58",
  "environment": "warehouse",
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
      "id": "gear",
      "type": "RotatingGear",
      "position": [
        0.9,
        2.5
      ],
      "radius": 0.55,
      "spin": 3,
      "motion": {
        "x": 0.6,
        "speed": 2
      }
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
  "hint": "Chọn thời điểm bánh răng rời khỏi đường rơi.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 20
      }
    ],
    "durationTicks": 64,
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
  "difficulty": "Hard"
};
