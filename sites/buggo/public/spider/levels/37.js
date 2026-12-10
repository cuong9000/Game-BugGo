// Cave v2; fixed authored data verified offline.
export default {
  "id": 37,
  "name": "Sợi tơ hồng cuối cùng",
  "hint": "Cắt hai tơ chống hai bên. Tơ hồng còn lại giữ ruồi rồi tự đứt sau nhịp cảnh báo.",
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
        -0.9,
        5.8
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        -0.9,
        1.9725731745040183
      ],
      "radius": 0.52
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.9,
        7.2
      ],
      "length": 1.4000000000000004,
      "type": "fragile",
      "breakAfter": 2.1,
      "visualStyle": "cave-warning",
      "warningSeconds": 1
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -2,
        7.2
      ],
      "length": 1.780449381476486,
      "type": "distance"
    },
    {
      "id": "c",
      "body": "fly",
      "anchor": [
        0.2,
        7.2
      ],
      "length": 1.780449381476486,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "launch-tooth",
      "type": "CrystalObstacle",
      "position": [
        -1.9,
        3.5
      ],
      "w": 0.5,
      "h": 1.6
    },
    {
      "id": "right-tooth",
      "type": "CrystalObstacle",
      "position": [
        0.1,
        3.4
      ],
      "w": 0.5,
      "h": 1.8
    }
  ],
  "stars": [
    [
      -0.9,
      5.25438
    ],
    [
      -0.9,
      4.59915
    ],
    [
      -0.9,
      2.72079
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
        "id": "c",
        "tick": 65
      }
    ],
    "durationTicks": 197,
    "verifiedStars": 3,
    "expectedEvents": [
      "ropeBreak:a"
    ]
  },
  "optimalCuts": 2,
  "prey": [
    -0.9,
    5.8
  ],
  "target": [
    -0.9,
    1.9725731745040183
  ]
};
