// Cave v2; fixed authored data verified offline.
export default {
  "id": 32,
  "name": "Neo tơ trôi ngang",
  "hint": "Cắt tơ trái để neo đang trôi kéo ruồi qua mép đá. Đợi neo đưa ruồi sang phải rồi thả.",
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
        -1.4,
        5.8
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.93240837883152,
        2.176993438997641
      ],
      "radius": 0.52
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.2,
        7
      ],
      "length": 1.6970562748477143,
      "type": "distance",
      "motion": {
        "x": 0.55,
        "speed": 0.4,
        "phase": 0
      }
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -2.3,
        7
      ],
      "length": 1.6,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "lower-crystal",
      "type": "CrystalObstacle",
      "position": [
        -1.5,
        3.5
      ],
      "w": 0.7,
      "h": 1.8
    }
  ],
  "stars": [
    [
      -0.94418,
      5.56326
    ],
    [
      -0.4313,
      5.3643
    ],
    [
      2.5971,
      2.78621
    ]
  ],
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "b",
        "tick": 15
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 90
      }
    ],
    "durationTicks": 161,
    "verifiedStars": 3,
    "expectedEvents": []
  },
  "optimalCuts": 2,
  "prey": [
    -1.4,
    5.8
  ],
  "target": [
    2.93240837883152,
    2.176993438997641
  ]
};
