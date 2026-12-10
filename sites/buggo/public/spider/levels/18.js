// Forest v2 authored configuration; actual fixed-step replay verified offline.
export default {
  "id": 18,
  "name": "Qua khe lá",
  "world": 2,
  "chapter": 2,
  "worldName": "Rừng nấm kỳ bí",
  "worldTone": "#9b7ac9",
  "environment": "forest",
  "roundSeconds": 20,
  "gravity": [
    0,
    -10.8
  ],
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        -1.3,
        4.8
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.0806046026713894,
        2.0506546000725843
      ],
      "radius": 0.6
    }
  ],
  "ropes": [
    {
      "id": "a",
      "body": "fly",
      "anchor": [
        0,
        6.4
      ],
      "length": 2.0615528128088307,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -2.1,
        6.7
      ],
      "length": 2.3615528128088306,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "left-leaf",
      "type": "LeafPlatform",
      "position": [
        -0.6791946049578428,
        2.8
      ],
      "w": 4.041610790084315,
      "h": 0.22
    },
    {
      "id": "right-leaf",
      "type": "LeafPlatform",
      "position": [
        3.041610790084315,
        2.8
      ],
      "w": 1.8,
      "h": 0.22
    }
  ],
  "stars": [
    [
      -0.93099,
      4.56064
    ],
    [
      0.16159,
      4.33384
    ],
    [
      1.74432,
      2.97497
    ]
  ],
  "hint": "Lấy đà trên tơ trước khi cắt. Đưa ruồi qua khoảng trống giữa hai chiếc lá.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "b",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 45
      }
    ],
    "durationTicks": 80,
    "verifiedStars": 3,
    "expectedEvents": []
  },
  "prey": [
    -1.3,
    4.8
  ],
  "target": [
    2.0806046026713894,
    2.0506546000725843
  ],
  "optimalCuts": 2,
  "special": false,
  "difficulty": "Normal",
  "contentVersion": "forest-v2"
};
