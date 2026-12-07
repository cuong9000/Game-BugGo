// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 36,
  "name": "Release the Rock",
  "world": 4,
  "chapter": 4,
  "worldName": "Hang động tơ nhện",
  "worldTone": "#6f83bd",
  "environment": "cave",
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
    },
    {
      "id": "rock",
      "type": "FallingRock",
      "position": [
        1.9,
        3.6
      ],
      "role": "weight",
      "radius": 0.38
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        1.916000252753221,
        1.3559980654964874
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
    },
    {
      "id": "rock-thread",
      "body": "rock",
      "anchor": [
        1.9,
        6.3
      ],
      "length": 2.7,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      0.50933,
      4.04693
    ],
    [
      1.09435,
      3.34811
    ],
    [
      1.50723,
      2.49703
    ]
  ],
  "hint": "Thả hòn đá khỏi đường đi trước khi cắt tơ ruồi.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "rock-thread",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 15
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 40
      }
    ],
    "durationTicks": 72,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.916000252753221,
    1.3559980654964874
  ],
  "optimalCuts": 3,
  "special": false,
  "difficulty": "Expert"
};
