// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 13,
  "name": "Double Bounce",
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
        -0.8,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        1.1059319355290398,
        5.044347751791933
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.8,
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
        -0.8,
        2.2
      ],
      "w": 1.2,
      "h": 0.18,
      "rotation": -0.12,
      "boost": 1.5,
      "restitution": 0.8
    },
    {
      "id": "m2",
      "type": "MushroomBouncePad",
      "position": [
        1.3,
        3.1
      ],
      "w": 1.5,
      "h": 0.18,
      "boost": 6,
      "restitution": 0.8
    }
  ],
  "stars": [
    [
      -0.8,
      3.05076
    ],
    [
      -0.46587,
      3.55812
    ],
    [
      0.6354,
      3.80818
    ]
  ],
  "hint": "Cú nảy đầu tiên đưa ruồi tới cây nấm thứ hai.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 110,
    "expectedEvents": [
      "bounce:m1",
      "bounce:m2"
    ],
    "verifiedStars": 3
  },
  "prey": [
    -0.8,
    4.5
  ],
  "target": [
    1.1059319355290398,
    5.044347751791933
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Normal"
};
