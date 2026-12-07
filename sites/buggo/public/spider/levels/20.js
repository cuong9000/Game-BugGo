// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 20,
  "name": "Forest Bounce Chain",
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
        -1.8,
        5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.952673738662929,
        5.3567338366286394
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -1.8,
        6.8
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
        -1.8,
        2.1
      ],
      "w": 1.3,
      "h": 0.18,
      "rotation": -0.1,
      "boost": 1.2,
      "restitution": 0.8
    },
    {
      "id": "m2",
      "type": "MushroomBouncePad",
      "position": [
        0,
        3.1
      ],
      "w": 1.5,
      "h": 0.18,
      "rotation": -0.12,
      "boost": 2,
      "restitution": 0.8
    },
    {
      "id": "m3",
      "type": "MushroomBouncePad",
      "position": [
        2.3,
        3
      ],
      "w": 1.5,
      "h": 0.18,
      "boost": 6,
      "restitution": 0.8
    }
  ],
  "stars": [
    [
      -1.8,
      2.48313
    ],
    [
      -0.48984,
      4.09736
    ],
    [
      1.5563,
      4.5256
    ]
  ],
  "hint": "Theo dõi đường nối giữa ba cây nấm trước khi thả ruồi.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 183,
    "expectedEvents": [
      "bounce:m1",
      "bounce:m2",
      "bounce:m3"
    ],
    "verifiedStars": 3
  },
  "prey": [
    -1.8,
    5
  ],
  "target": [
    2.952673738662929,
    5.3567338366286394
  ],
  "optimalCuts": 1,
  "special": true,
  "difficulty": "Normal"
};
