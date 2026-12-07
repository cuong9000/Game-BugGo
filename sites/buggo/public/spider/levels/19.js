// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 19,
  "name": "Swing Bounce Window",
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
        2.276975929266649,
        5.252905317174225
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
      "id": "m1",
      "type": "MushroomBouncePad",
      "position": [
        1.8,
        1.9
      ],
      "w": 1.7,
      "h": 0.18,
      "boost": 8
    },
    {
      "id": "fence",
      "type": "WoodenBlock",
      "position": [
        0.6,
        2.8
      ],
      "w": 0.25,
      "h": 0.8
    }
  ],
  "stars": [
    [
      0.84297,
      3.71909
    ],
    [
      1.54693,
      2.3956
    ],
    [
      1.91384,
      3.46588
    ]
  ],
  "hint": "Đu qua khe rồi đáp lên mũ nấm để lấy độ cao.",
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
    "durationTicks": 67,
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
    2.276975929266649,
    5.252905317174225
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal"
};
