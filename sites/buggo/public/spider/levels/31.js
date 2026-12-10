// Cave v2; fixed authored data verified offline.
export default {
  "id": 31,
  "name": "Nhện qua cửa hang",
  "hint": "Quan sát nhện đi ngang cửa hang. Cắt tơ phụ rồi thả ruồi khi nhện quay lại.",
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
        -0.5,
        6
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        -1.199705337006519,
        2.123179706337693
      ],
      "radius": 0.52,
      "motion": {
        "x": 1.15,
        "speed": 0.75,
        "phase": 0.4
      }
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.5,
        7.4
      ],
      "length": 1.4000000000000004,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -1.4,
        7.3
      ],
      "length": 1.8311388300841895,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "left-crystal",
      "type": "CrystalObstacle",
      "position": [
        -1.75,
        3.5
      ],
      "w": 0.5,
      "h": 2.2
    },
    {
      "id": "right-crystal",
      "type": "CrystalObstacle",
      "position": [
        0.85,
        3.2
      ],
      "w": 0.5,
      "h": 1.6
    }
  ],
  "stars": [
    [
      -0.5,
      5.47311
    ],
    [
      -0.5,
      4.82689
    ],
    [
      -0.5,
      2.78655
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
        "tick": 90
      }
    ],
    "durationTicks": 162,
    "verifiedStars": 3,
    "expectedEvents": []
  },
  "optimalCuts": 2,
  "prey": [
    -0.5,
    6
  ],
  "target": [
    -1.199705337006519,
    2.123179706337693
  ]
};
