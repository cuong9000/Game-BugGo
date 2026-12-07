// Authored level; reference inputs verified with the fixed-step simulator.
export default {
  "id": 31,
  "name": "Four Silk Threads",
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
        1.232497694891959,
        3.1722660459279646
      ]
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -2.4,
        6.3
      ],
      "length": 3,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.8,
        6.3
      ],
      "length": 1.969771560359221,
      "type": "distance"
    },
    {
      "id": "c",
      "body": "fly",
      "anchor": [
        0.8,
        6.3
      ],
      "length": 1.969771560359221,
      "type": "distance"
    },
    {
      "id": "d",
      "body": "fly",
      "anchor": [
        2.4,
        6.3
      ],
      "length": 3,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      0.1936,
      4.26731
    ],
    [
      0.44738,
      4.02244
    ],
    [
      0.7633,
      3.76392
    ]
  ],
  "hint": "Cắt lần lượt các tơ bên trái, giữ tơ phải để lấy đà.",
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
        "tick": 8
      },
      {
        "kind": "cut",
        "id": "c",
        "tick": 16
      },
      {
        "kind": "cut",
        "id": "d",
        "tick": 40
      }
    ],
    "durationTicks": 49,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    0,
    4.5
  ],
  "target": [
    1.232497694891959,
    3.1722660459279646
  ],
  "optimalCuts": 4,
  "special": false,
  "difficulty": "Expert"
};
