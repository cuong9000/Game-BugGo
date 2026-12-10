// Cave v2; fixed authored data verified offline.
export default {
  "id": 35,
  "name": "Đá treo sắp rơi",
  "hint": "Tơ hồng dưới hòn đá báo trước nhịp rơi. Đợi đá rơi khỏi đường rồi thả ruồi.",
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
    },
    {
      "id": "rock",
      "type": "FallingRock",
      "role": "weight",
      "position": [
        0,
        3.9
      ],
      "radius": 0.35,
      "visualStyle": "cave-warning"
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0,
        1.8203465561192458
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
    },
    {
      "id": "rock-timer",
      "body": "rock",
      "anchor": [
        0,
        7.6
      ],
      "length": 3.7,
      "type": "fragile",
      "breakAfter": 1.2,
      "visualStyle": "cave-warning",
      "warningSeconds": 1
    }
  ],
  "objects": [
    {
      "id": "left-pillar",
      "type": "CrystalObstacle",
      "position": [
        -1.1,
        2.5
      ],
      "w": 0.35,
      "h": 2
    },
    {
      "id": "right-pillar",
      "type": "CrystalObstacle",
      "position": [
        1.1,
        2.5
      ],
      "w": 0.35,
      "h": 2
    }
  ],
  "stars": [
    [
      0,
      5.43533
    ],
    [
      0,
      4.88139
    ],
    [
      0,
      2.50968
    ]
  ],
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "b",
        "tick": 25
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 155
      }
    ],
    "durationTicks": 230,
    "verifiedStars": 3,
    "expectedEvents": [
      "ropeBreak:rock-timer"
    ]
  },
  "optimalCuts": 2,
  "prey": [
    0,
    6
  ],
  "target": [
    0,
    1.8203465561192458
  ]
};
