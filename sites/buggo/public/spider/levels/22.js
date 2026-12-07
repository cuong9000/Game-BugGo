// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 22,
  "name": "Workshop Spring",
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
        5.560368112083226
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
      "id": "spring",
      "type": "Spring",
      "position": [
        0,
        2
      ],
      "w": 1.2,
      "h": 0.18,
      "boost": 8
    }
  ],
  "stars": [
    [
      0,
      3.39658
    ],
    [
      0,
      2.46236
    ],
    [
      0,
      3.78817
    ]
  ],
  "hint": "Lò xo tạo cú bật mạnh hơn một mặt sàn thường.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 54,
    "expectedEvents": [
      "bounce:spring"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0,
    5.560368112083226
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Hard"
};
