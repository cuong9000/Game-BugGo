// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 11,
  "name": "First Mushroom Bounce",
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
        5.3011373055515545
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
      "w": 1.5,
      "h": 0.18,
      "boost": 9
    }
  ],
  "stars": [
    [
      0,
      3.55199
    ],
    [
      0,
      2.54677
    ],
    [
      0,
      3.88547
    ]
  ],
  "hint": "Thả ruồi lên mũ nấm để bật tới nhện phía trên.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 50,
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
    5.3011373055515545
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Normal"
};
