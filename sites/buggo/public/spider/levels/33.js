// Cave v2; fixed authored data verified offline.
export default {
  "id": 33,
  "name": "Hai miệng hang",
  "hint": "Thả ruồi vào cổng tím. Cổng xanh đưa ruồi sang khoang bên phải.",
  "world": 4,
  "chapter": 4,
  "worldName": "Hang động tơ nhện",
  "worldTone": "#6f83bd",
  "environment": "cave",
  "roundSeconds": 20,
  "gravity": [
    0,
    -4.8
  ],
  "difficulty": "Expert",
  "contentVersion": "cave-v2",
  "special": false,
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        0,
        6
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.4,
        2.110524627873183
      ],
      "radius": 0.52
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0,
        7.4
      ],
      "length": 1.4000000000000004,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.9,
        7.3
      ],
      "length": 1.8311388300841895,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "entry",
      "type": "TeleportPortal",
      "position": [
        0,
        4.3
      ],
      "radius": 0.38,
      "pair": "exit",
      "velocityRotation": 0
    },
    {
      "id": "exit",
      "type": "TeleportPortal",
      "position": [
        2.4,
        4.4
      ],
      "radius": 0.38,
      "pair": "entry"
    },
    {
      "id": "divider",
      "type": "CrystalObstacle",
      "position": [
        1.2,
        3.5
      ],
      "w": 0.35,
      "h": 4.6
    }
  ],
  "stars": [
    [
      0,
      5.47311
    ],
    [
      0,
      4.82689
    ],
    [
      2.4,
      2.73915
    ]
  ],
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "b",
        "tick": 20
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 100
      }
    ],
    "durationTicks": 168,
    "verifiedStars": 3,
    "expectedEvents": [
      "teleport:entry"
    ]
  },
  "optimalCuts": 2,
  "prey": [
    0,
    6
  ],
  "target": [
    2.4,
    2.110524627873183
  ]
};
