// Cave v2; fixed authored data verified offline.
export default {
  "id": 39,
  "name": "Ba đốm sáng tắt dần",
  "hint": "Ba sao sẽ tắt lần lượt. Thả ruồi qua khe ngay sau khi cắt tơ phụ.",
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
        0.7,
        6.4
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0.7,
        2.116940216316504
      ],
      "radius": 0.52
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0.7,
        7.800000000000001
      ],
      "length": 1.4000000000000004,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.20000000000000007,
        7.7
      ],
      "length": 1.8311388300841895,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "left-tooth",
      "type": "CrystalObstacle",
      "position": [
        -0.4,
        3.5
      ],
      "w": 0.45,
      "h": 2
    },
    {
      "id": "right-tooth",
      "type": "CrystalObstacle",
      "position": [
        1.8,
        3.7
      ],
      "w": 0.45,
      "h": 1.6
    }
  ],
  "stars": [
    [
      0.7,
      5.83533
    ],
    [
      0.7,
      5.28139
    ],
    [
      0.7,
      2.90968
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
        "tick": 65
      }
    ],
    "durationTicks": 141,
    "verifiedStars": 3,
    "expectedEvents": []
  },
  "optimalCuts": 2,
  "starWindows": [
    {
      "index": 0,
      "from": 0,
      "until": 3.2
    },
    {
      "index": 1,
      "from": 0,
      "until": 3.85
    },
    {
      "index": 2,
      "from": 0,
      "until": 4.5
    }
  ],
  "prey": [
    0.7,
    6.4
  ],
  "target": [
    0.7,
    2.116940216316504
  ]
};
