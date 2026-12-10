// Cave v2; fixed authored data verified offline.
export default {
  "id": 34,
  "name": "Cổng bẻ hướng",
  "hint": "Cổng tím xoay đà rơi sang phải. Thả ruồi rồi theo đường cong qua khe đá.",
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
        -2,
        6
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        1.1094829313878116,
        2.9929226590489098
      ],
      "radius": 0.52
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -2,
        7.4
      ],
      "length": 1.4000000000000004,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -2.9,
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
        -2,
        4.5
      ],
      "radius": 0.38,
      "pair": "exit",
      "velocityRotation": 1.5707963267948966
    },
    {
      "id": "exit",
      "type": "TeleportPortal",
      "position": [
        -0.5,
        3.7
      ],
      "radius": 0.38,
      "pair": "entry"
    },
    {
      "id": "wall",
      "type": "CrystalObstacle",
      "position": [
        -1.15,
        2.2
      ],
      "w": 0.25,
      "h": 2.3
    }
  ],
  "stars": [
    [
      -2,
      5.47311
    ],
    [
      -0.42456,
      3.698
    ],
    [
      0.57058,
      3.38702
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
    "durationTicks": 163,
    "verifiedStars": 3,
    "expectedEvents": [
      "teleport:entry"
    ]
  },
  "optimalCuts": 2,
  "prey": [
    -2,
    6
  ],
  "target": [
    1.1094829313878116,
    2.9929226590489098
  ]
};
