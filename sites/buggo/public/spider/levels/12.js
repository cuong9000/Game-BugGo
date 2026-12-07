// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 12,
  "name": "Tilted Cap",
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
        0.41295908279269383,
        3.112418233062119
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
        2.2
      ],
      "w": 1.7,
      "h": 0.18,
      "rotation": -0.32,
      "boost": 5
    }
  ],
  "stars": [
    [
      0,
      4.00365
    ],
    [
      0,
      3.39658
    ],
    [
      0,
      2.76086
    ]
  ],
  "hint": "Mũ nấm nghiêng làm đổi hướng cú bật.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 40,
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
    0.41295908279269383,
    3.112418233062119
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Normal"
};
