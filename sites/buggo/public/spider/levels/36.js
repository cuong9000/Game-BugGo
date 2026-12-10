// Cave v2; fixed authored data verified offline.
export default {
  "id": 36,
  "name": "Giọt tơ ngược trọng lực",
  "hint": "Rơi qua tinh thể đảo trọng lực. Ruồi chậm lại rồi bay lên nhện ở trần hang.",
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
        -0.8,
        6
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        -0.8,
        6.6716762066936095
      ],
      "radius": 0.52
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        -0.8,
        7.4
      ],
      "length": 1.4000000000000004,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -1.7000000000000002,
        7.3
      ],
      "length": 1.8311388300841895,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "gravity",
      "type": "GravitySwitch",
      "position": [
        -0.8,
        3.4
      ],
      "w": 0.9,
      "h": 0.24,
      "gravity": [
        0,
        4.8
      ]
    },
    {
      "id": "left-tooth",
      "type": "CrystalObstacle",
      "position": [
        -1.8,
        4.3
      ],
      "w": 0.4,
      "h": 1.5
    },
    {
      "id": "right-tooth",
      "type": "CrystalObstacle",
      "position": [
        0.2,
        4.3
      ],
      "w": 0.4,
      "h": 1.5
    }
  ],
  "stars": [
    [
      -0.8,
      5.47311
    ],
    [
      -0.8,
      4.82689
    ],
    [
      -0.8,
      4.11539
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
    "durationTicks": 302,
    "verifiedStars": 3,
    "expectedEvents": [
      "gravity:gravity"
    ]
  },
  "optimalCuts": 2,
  "prey": [
    -0.8,
    6
  ],
  "target": [
    -0.8,
    6.6716762066936095
  ]
};
