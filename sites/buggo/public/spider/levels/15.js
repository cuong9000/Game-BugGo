// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 15,
  "name": "Around the Giant Cap",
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
        1.9147981771091636,
        1.3551256327165762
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
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "giant",
      "type": "MushroomBouncePad",
      "position": [
        0,
        2.5
      ],
      "w": 2,
      "h": 1,
      "boost": 1
    }
  ],
  "stars": [
    [
      0.50752,
      4.04816
    ],
    [
      1.09279,
      3.34846
    ],
    [
      1.50585,
      2.49677
    ]
  ],
  "hint": "Đu sang bên phải để tránh mũ nấm lớn.",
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
        "tick": 25
      }
    ],
    "durationTicks": 57,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.9147981771091636,
    1.3551256327165762
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal"
};
