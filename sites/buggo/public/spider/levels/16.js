// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 16,
  "name": "Living Vine",
  "world": 2,
  "chapter": 2,
  "worldName": "Rừng nấm",
  "worldTone": "#9b7ac9",
  "environment": "forest",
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
        1.6689217953362394,
        3.450009250363298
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
      "type": "distance",
      "motion": {
        "x": 0.6,
        "speed": 1.8
      }
    }
  ],
  "objects": [],
  "stars": [
    [
      0.31999,
      4.43117
    ],
    [
      0.67384,
      4.22243
    ],
    [
      1.04359,
      4.00907
    ]
  ],
  "hint": "Điểm neo đang chuyển động; chọn thời điểm cắt sợi còn lại.",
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
        "tick": 30
      }
    ],
    "durationTicks": 38,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.6689217953362394,
    3.450009250363298
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal"
};
