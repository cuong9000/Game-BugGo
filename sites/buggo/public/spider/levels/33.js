// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 33,
  "name": "Anchor Relay",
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
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        1.225164228249571,
        2.7772262322824397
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
      "id": "h1",
      "type": "AutomaticAnchor",
      "position": [
        1,
        4.2
      ],
      "range": 1.1,
      "after": 0.12
    },
    {
      "id": "h2",
      "type": "AutomaticAnchor",
      "position": [
        2,
        4
      ],
      "range": 1.5,
      "after": 0.8
    }
  ],
  "stars": [
    [
      0.2598,
      3.49208
    ],
    [
      1.45917,
      3.28446
    ],
    [
      2.59263,
      3.78922
    ]
  ],
  "hint": "Chuyển lần lượt qua hai điểm neo tự động.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "auto-h1",
        "tick": 45
      },
      {
        "kind": "cut",
        "id": "auto-h2",
        "tick": 95
      }
    ],
    "durationTicks": 108,
    "expectedEvents": [
      "attach:auto-h1",
      "attach:auto-h2"
    ],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.225164228249571,
    2.7772262322824397
  ],
  "optimalCuts": 3,
  "special": false,
  "difficulty": "Expert"
};
