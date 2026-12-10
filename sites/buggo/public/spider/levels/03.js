// Garden v2 authored configuration; physical replay verified offline.
export default {
  "id": 3,
  "name": "Chiếc võng đung đưa",
  "world": 1,
  "chapter": 1,
  "worldName": "Khu vườn xanh",
  "worldTone": "#79b86b",
  "environment": "garden",
  "roundSeconds": 20,
  "gravity": [
    0,
    -4.8
  ],
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        -1.7,
        5.2
      ]
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        2.8956724738636104,
        1.9399037184308665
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
        6.1
      ],
      "length": 1.9235384061671343,
      "type": "distance"
    }
  ],
  "objects": [],
  "stars": [
    [
      -1.44243,
      4.82745
    ],
    [
      -0.45516,
      4.23109
    ],
    [
      0.80815,
      3.97407
    ]
  ],
  "hint": "Quan sát đường đu sang phải; cắt sợi tơ khi ruồi đi qua giữa.",
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "a",
        "tick": 66
      }
    ],
    "durationTicks": 118,
    "expectedEvents": [],
    "verifiedStars": 3
  },
  "prey": [
    -1.7,
    5.2
  ],
  "target": [
    2.8956724738636104,
    1.9399037184308665
  ],
  "optimalCuts": 1,
  "special": false,
  "difficulty": "Easy",
  "contentVersion": "garden-v2"
};
