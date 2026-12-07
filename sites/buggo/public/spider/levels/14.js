// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 14,
  "name": "Reach the Canopy",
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
        0,
        5.860465827133017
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
      "id": "m1",
      "type": "MushroomBouncePad",
      "position": [
        0,
        1.5
      ],
      "w": 1.3,
      "h": 0.18,
      "boost": 10
    }
  ],
  "stars": [
    [
      0,
      3.14158
    ],
    [
      0,
      2.07795
    ],
    [
      0,
      3.8114
    ]
  ],
  "hint": "Lấy đà rơi để nấm đẩy ruồi lên tán cây.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 62,
    "expectedEvents": [
      "bounce:m1"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    0,
    5.860465827133017
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Normal"
};
