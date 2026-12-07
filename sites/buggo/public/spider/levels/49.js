// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 49,
  "name": "Kingdom Labyrinth",
  "world": 5,
  "chapter": 5,
  "worldName": "Vương quốc côn trùng",
  "worldTone": "#e2a84b",
  "environment": "kingdom",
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
        -0.4,
        4.5
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        -1.0429446440395487,
        5.095157217399049
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.4,
        6.3
      ],
      "length": 1.8,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "leaf",
      "type": "LeafPlatform",
      "position": [
        0,
        3.1
      ],
      "w": 1.8,
      "h": 0.16,
      "rotation": 0.42
    },
    {
      "id": "spring",
      "type": "Spring",
      "position": [
        -1.7,
        1.5
      ],
      "w": 1.8,
      "h": 0.18,
      "boost": 7,
      "rotation": -0.12
    },
    {
      "id": "wind",
      "type": "WindFan",
      "position": [
        -1,
        3.3
      ],
      "w": 4,
      "h": 4,
      "force": [
        2,
        0
      ]
    },
    {
      "id": "wall",
      "type": "WoodenBlock",
      "position": [
        0.3,
        2.6
      ],
      "w": 0.24,
      "h": 1.2
    },
    {
      "id": "gear",
      "type": "RotatingGear",
      "position": [
        2.8,
        3
      ],
      "radius": 0.4,
      "spin": 2
    }
  ],
  "stars": [
    [
      -0.21765,
      3.24385
    ],
    [
      -1.39554,
      2.15053
    ],
    [
      -1.37848,
      2.99322
    ]
  ],
  "hint": "Trượt trên lá, tới lò xo và tận dụng gió để vượt mê cung.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      }
    ],
    "durationTicks": 101,
    "expectedEvents": [
      "platform:leaf",
      "bounce:spring",
      "wind:wind"
    ],
    "verifiedStars": 3
  },
  "prey": [
    -0.4,
    4.5
  ],
  "target": [
    -1.0429446440395487,
    5.095157217399049
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Master"
};
