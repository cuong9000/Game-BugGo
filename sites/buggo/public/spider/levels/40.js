// Cave v2; fixed authored data verified offline.
export default {
  "id": 40,
  "name": "Nhện ở trần hang",
  "hint": "Cắt tơ phụ rồi thả ruồi qua cổng. Tinh thể xanh đảo trọng lực; nhện đang đợi trên trần.",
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
  "special": true,
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        -2.2,
        6
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        -1.5363126611109035,
        7.0108254265733265
      ],
      "radius": 0.52,
      "motion": {
        "x": 0.8,
        "speed": 0.6,
        "phase": 1
      }
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -2.2,
        7.4
      ],
      "length": 1.4000000000000004,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -3.1,
        7.3
      ],
      "length": 1.8311388300841895,
      "type": "distance"
    },
    {
      "id": "c",
      "body": "fly",
      "anchor": [
        -1.3,
        7.4
      ],
      "length": 2.0643316977093242,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "entry",
      "type": "TeleportPortal",
      "position": [
        -2.2,
        4.5
      ],
      "radius": 0.38,
      "pair": "exit",
      "velocityRotation": 0
    },
    {
      "id": "exit",
      "type": "TeleportPortal",
      "position": [
        1.3,
        4.3
      ],
      "radius": 0.38,
      "pair": "entry"
    },
    {
      "id": "gravity",
      "type": "GravitySwitch",
      "position": [
        1.3,
        2.6
      ],
      "w": 1,
      "h": 0.24,
      "gravity": [
        0,
        4.8
      ]
    },
    {
      "id": "divider",
      "type": "CrystalObstacle",
      "position": [
        -0.2,
        3.6
      ],
      "w": 0.35,
      "h": 4.3
    }
  ],
  "stars": [
    [
      -2.2,
      5.47311
    ],
    [
      1.3,
      4.22256
    ],
    [
      1.3,
      3.60398
    ]
  ],
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "c",
        "tick": 15
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 45
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 100
      }
    ],
    "durationTicks": 308,
    "verifiedStars": 3,
    "expectedEvents": [
      "teleport:entry",
      "gravity:gravity"
    ]
  },
  "optimalCuts": 3,
  "prey": [
    -2.2,
    6
  ],
  "target": [
    -1.5363126611109035,
    7.0108254265733265
  ]
};
