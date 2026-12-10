// Cave v2; fixed authored data verified offline.
export default {
  "id": 38,
  "name": "Khe đá di động",
  "hint": "Theo nhịp hai mỏm đá. Thả ruồi khi khe đá đi qua đường rơi.",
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
    }
  ],
  "objects": [
    {
      "id": "left-jaw",
      "type": "CrystalObstacle",
      "position": [
        -1.05,
        3.3
      ],
      "w": 1.2,
      "h": 0.5,
      "motion": {
        "x": 0.65,
        "speed": 0.5,
        "phase": 1.2
      }
    },
    {
      "id": "right-jaw",
      "type": "CrystalObstacle",
      "position": [
        1.05,
        3.3
      ],
      "w": 1.2,
      "h": 0.5,
      "motion": {
        "x": 0.65,
        "speed": 0.5,
        "phase": 1.2
      }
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
      0,
      2.60321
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
        "tick": 170
      }
    ],
    "durationTicks": 245,
    "verifiedStars": 3,
    "expectedEvents": []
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
