// Warehouse v2; fixed authored data verified offline.
export default {
  "id": 21,
  "name": "Đối trọng mở lối",
  "hint": "Cắt dây đối trọng để hạ thanh chắn. Sau đó cắt tơ phụ và thả ruồi.",
  "world": 3,
  "chapter": 3,
  "worldName": "Nhà kho bỏ hoang",
  "worldTone": "#c58b58",
  "environment": "warehouse",
  "roundSeconds": 20,
  "gravity": [
    0,
    -4.8
  ],
  "difficulty": "Hard",
  "contentVersion": "warehouse-v2",
  "special": false,
  "bodies": [
    {
      "id": "fly",
      "type": "Fly",
      "position": [
        0,
        5.8
      ]
    },
    {
      "id": "counterweight",
      "type": "Counterweight",
      "role": "weight",
      "position": [
        -2.7,
        5
      ],
      "radius": 0.24
    }
  ],
  "targets": [
    {
      "id": "spider",
      "position": [
        0,
        1.722522738854766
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
        7.3
      ],
      "length": 1.5,
      "type": "distance"
    },
    {
      "id": "b",
      "body": "fly",
      "anchor": [
        -0.8,
        7.4
      ],
      "length": 2.088854381999832,
      "type": "distance"
    },
    {
      "id": "counterweight-rope",
      "body": "counterweight",
      "anchor": [
        -2.7,
        6.5
      ],
      "length": 1.5,
      "type": "distance"
    }
  ],
  "objects": [
    {
      "id": "pulley",
      "type": "Pulley",
      "position": [
        -2.7,
        6.5
      ]
    },
    {
      "id": "lift-bar",
      "type": "WoodenBlock",
      "position": [
        0,
        2.8
      ],
      "w": 2.6,
      "h": 0.3,
      "linkWeight": "counterweight",
      "linkY": -1
    }
  ],
  "stars": [
    [
      0,
      5.34478
    ],
    [
      0,
      4.73462
    ],
    [
      0,
      2.58655
    ]
  ],
  "solution": {
    "actions": [
      {
        "kind": "cut",
        "id": "counterweight-rope",
        "tick": 0
      },
      {
        "kind": "cut",
        "id": "b",
        "tick": 45
      },
      {
        "kind": "cut",
        "id": "a",
        "tick": 100
      }
    ],
    "durationTicks": 173,
    "verifiedStars": 3,
    "expectedEvents": [
      "pulley:lift-bar"
    ]
  },
  "optimalCuts": 3,
  "prey": [
    0,
    5.8
  ],
  "target": [
    0,
    1.722522738854766
  ]
};
