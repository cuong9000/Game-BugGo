// Authored Hard campaign v3; offline3star proof and timing probes recorded.
export default [
  {
    "id": 21,
    "name": "Đối trọng mở lối",
    "hint": "Cắt dây đối trọng để hạ thanh chắn. Sau đó cắt tơ phụ và thả ruồi. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
          -0.85,
          1.722522738854766
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -4.484203673205104
        }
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
      -0.85,
      1.722522738854766
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 3.533333333333333
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.85
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.383333333333333
      }
    ]
  },
  {
    "id": 22,
    "name": "Chạm nút mở cửa",
    "hint": "Đu qua nút bên cạnh rồi cắt tơ cuối. Nút mở cửa phía dưới. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
    "special": false,
    "bodies": [
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          -1.3,
          5.5
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          3.025195351111704,
          1.758444407124381
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -5.875796326794896
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          0,
          7
        ],
        "length": 1.9849433241279208,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -2.2,
          7
        ],
        "length": 2.0492855684535902,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "switch",
        "type": "PressureSwitch",
        "position": [
          -0.65,
          4.9
        ],
        "w": 0.7,
        "h": 0.65,
        "activates": [
          "door"
        ]
      },
      {
        "id": "door",
        "type": "MovingDoor",
        "position": [
          0.6,
          2.8
        ],
        "w": 3,
        "h": 0.25,
        "requires": "switch",
        "offset": [
          3.4,
          0
        ],
        "openSpeed": 2
      }
    ],
    "stars": [
      [
        -0.90374,
        5.23273
      ],
      [
        -0.32202,
        5.04135
      ],
      [
        0.20771,
        4.77925
      ]
    ],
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
          "tick": 60
        }
      ],
      "durationTicks": 123,
      "verifiedStars": 3,
      "expectedEvents": [
        "switch:switch"
      ]
    },
    "optimalCuts": 2,
    "prey": [
      -1.3,
      5.5
    ],
    "target": [
      3.025195351111704,
      1.758444407124381
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 1.9500000000000002
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.3666666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 2.666666666666667
      }
    ]
  },
  {
    "id": 23,
    "name": "Dọn hòn đá treo",
    "hint": "Hòn đá chặn đường rơi. Thả đá trước, chờ lối trống rồi thả ruồi. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
        "id": "rock",
        "type": "FallingRock",
        "role": "weight",
        "position": [
          0,
          3.5
        ],
        "radius": 0.24
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.85,
          1.722522738854766
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -4.834203673205104
        }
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
        "id": "rock-rope",
        "body": "rock",
        "anchor": [
          0,
          5
        ],
        "length": 1.5,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "rail-left",
        "type": "WoodenBlock",
        "position": [
          -1.1,
          2.6
        ],
        "w": 0.4,
        "h": 1.8
      },
      {
        "id": "rail-right",
        "type": "WoodenBlock",
        "position": [
          1.1,
          2.6
        ],
        "w": 0.4,
        "h": 1.8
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
          "id": "rock-rope",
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
          "tick": 110
        }
      ],
      "durationTicks": 183,
      "verifiedStars": 3,
      "expectedEvents": []
    },
    "optimalCuts": 3,
    "prey": [
      0,
      5.8
    ],
    "target": [
      -0.85,
      1.722522738854766
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 3.7
      },
      {
        "index": 1,
        "from": 0,
        "until": 4.016666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.550000000000001
      }
    ]
  },
  {
    "id": 24,
    "name": "Cân hàng mở chốt",
    "hint": "Cắt dây vật nặng để chạm mặt cân. Cửa mở rồi mới thả ruồi. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
        "id": "weight",
        "type": "Counterweight",
        "role": "weight",
        "position": [
          -2.3,
          5.4
        ],
        "radius": 0.24
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.85,
          1.722522738854766
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -4.834203673205104
        }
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
        "id": "weight-rope",
        "body": "weight",
        "anchor": [
          -2.3,
          6.9
        ],
        "length": 1.5,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "scale",
        "type": "PressureSwitch",
        "position": [
          -2.3,
          3
        ],
        "w": 0.8,
        "h": 0.2,
        "activates": [
          "door"
        ]
      },
      {
        "id": "door",
        "type": "MovingDoor",
        "position": [
          0,
          2.7
        ],
        "w": 3,
        "h": 0.25,
        "requires": "scale",
        "offset": [
          3.4,
          0
        ],
        "openSpeed": 2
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
          "id": "weight-rope",
          "tick": 0
        },
        {
          "kind": "cut",
          "id": "b",
          "tick": 40
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 110
        }
      ],
      "durationTicks": 183,
      "verifiedStars": 3,
      "expectedEvents": [
        "switch:scale"
      ]
    },
    "optimalCuts": 3,
    "prey": [
      0,
      5.8
    ],
    "target": [
      -0.85,
      1.722522738854766
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 3.7
      },
      {
        "index": 1,
        "from": 0,
        "until": 4.016666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.550000000000001
      }
    ]
  },
  {
    "id": 25,
    "name": "Khe bánh răng",
    "hint": "Quan sát hai thanh bánh răng quay. Thả ruồi khi khe giữa mở rộng. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
    "special": false,
    "bodies": [
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          0,
          5.8
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.85,
          1.722522738854766
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -1.8592036732051036
        }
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
      }
    ],
    "objects": [
      {
        "id": "gear-left",
        "type": "RotatingGear",
        "visualStyle": "warehouse-rotor",
        "position": [
          -0.95,
          3
        ],
        "w": 1.7,
        "h": 0.2,
        "spin": 0.9368421052631579
      },
      {
        "id": "gear-right",
        "type": "RotatingGear",
        "visualStyle": "warehouse-rotor",
        "position": [
          0.95,
          3
        ],
        "w": 1.7,
        "h": 0.2,
        "spin": -0.9368421052631579
      }
    ],
    "stars": [
      [
        0,
        5.30959
      ],
      [
        0,
        4.68139
      ],
      [
        0,
        2.4955
      ]
    ],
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
          "tick": 25
        }
      ],
      "durationTicks": 98,
      "verifiedStars": 3,
      "expectedEvents": []
    },
    "optimalCuts": 2,
    "prey": [
      0,
      5.8
    ],
    "target": [
      -0.85,
      1.722522738854766
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 2.316666666666667
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.6166666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 3.1500000000000004
      }
    ]
  },
  {
    "id": 26,
    "name": "Nhịp điện an toàn",
    "hint": "Đợi dải điện qua nhịp sáng rồi tắt. Thả ruồi trong khoảng an toàn. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
    "special": false,
    "bodies": [
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          0,
          5.8
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.85,
          1.722522738854766
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -5.184203673205104
        }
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
      }
    ],
    "objects": [
      {
        "id": "electric",
        "type": "ElectricTrap",
        "position": [
          0,
          3
        ],
        "w": 2,
        "h": 0.22,
        "period": 3,
        "warningSeconds": 0.4,
        "activeSeconds": 1,
        "phase": 1.2
      },
      {
        "id": "side-crate",
        "type": "WoodenBlock",
        "position": [
          1.5,
          2.4
        ],
        "w": 0.6,
        "h": 1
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
          "id": "b",
          "tick": 0
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 120
        }
      ],
      "durationTicks": 193,
      "verifiedStars": 3,
      "expectedEvents": []
    },
    "optimalCuts": 2,
    "prey": [
      0,
      5.8
    ],
    "target": [
      -0.85,
      1.722522738854766
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 3.8666666666666667
      },
      {
        "index": 1,
        "from": 0,
        "until": 4.183333333333334
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.716666666666667
      }
    ]
  },
  {
    "id": 27,
    "name": "Hai công tắc nối tiếp",
    "hint": "Thả kiện trái để mở cửa trên. Kiện phải mới tới được nút mở cửa dưới. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
        "id": "left-weight",
        "type": "Counterweight",
        "role": "weight",
        "position": [
          -2.5,
          5.7
        ],
        "radius": 0.24
      },
      {
        "id": "right-weight",
        "type": "Counterweight",
        "role": "weight",
        "position": [
          2.5,
          5.7
        ],
        "radius": 0.24
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.85,
          1.722522738854766
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -6.934203673205104
        }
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
        "id": "left-weight-rope",
        "body": "left-weight",
        "anchor": [
          -2.5,
          7.2
        ],
        "length": 1.5,
        "type": "distance"
      },
      {
        "id": "right-weight-rope",
        "body": "right-weight",
        "anchor": [
          2.5,
          7.2
        ],
        "length": 1.5,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "switch-a",
        "type": "PressureSwitch",
        "position": [
          -2.5,
          3.6
        ],
        "w": 0.8,
        "h": 0.2,
        "activates": [
          "access-door"
        ]
      },
      {
        "id": "access-door",
        "type": "MovingDoor",
        "position": [
          2.5,
          4.4
        ],
        "w": 1.2,
        "h": 0.25,
        "requires": "switch-a",
        "offset": [
          1.8,
          0
        ],
        "openSpeed": 2
      },
      {
        "id": "switch-b",
        "type": "PressureSwitch",
        "position": [
          2.5,
          2.9
        ],
        "w": 0.8,
        "h": 0.2,
        "activates": [
          "final-door"
        ]
      },
      {
        "id": "final-door",
        "type": "MovingDoor",
        "position": [
          0,
          2.6
        ],
        "w": 3,
        "h": 0.25,
        "requires": "switch-b",
        "offset": [
          3.4,
          0
        ],
        "openSpeed": 2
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
          "id": "left-weight-rope",
          "tick": 0
        },
        {
          "kind": "cut",
          "id": "right-weight-rope",
          "tick": 45
        },
        {
          "kind": "cut",
          "id": "b",
          "tick": 100
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 170
        }
      ],
      "durationTicks": 243,
      "verifiedStars": 3,
      "expectedEvents": [
        "switch:switch-a",
        "switch:switch-b"
      ]
    },
    "optimalCuts": 4,
    "prey": [
      0,
      5.8
    ],
    "target": [
      -0.85,
      1.722522738854766
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 4.7
      },
      {
        "index": 1,
        "from": 0,
        "until": 5.016666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 5.55
      }
    ]
  },
  {
    "id": 28,
    "name": "Băng chuyền lấy đà",
    "hint": "Thả xuống băng chuyền. Tơ dài giữ ruồi đu ra khỏi mép; cắt tơ sau khi đã lấy đà. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
    "special": false,
    "bodies": [
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          -1.2,
          5.3
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          3.292015537620914,
          1.989756387375911
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -6.995796326794897
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          0,
          6.5
        ],
        "length": 3.6970562748477143,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -1.2,
          6.9
        ],
        "length": 1.6000000000000005,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "belt",
        "type": "ConveyorBelt",
        "position": [
          -1.1,
          3
        ],
        "w": 2.1,
        "h": 0.25,
        "speed": 2.8
      },
      {
        "id": "crate",
        "type": "WoodenBlock",
        "position": [
          -2.7,
          2.1
        ],
        "w": 0.6,
        "h": 1
      }
    ],
    "stars": [
      [
        -1.2,
        4.84478
      ],
      [
        -1.2,
        4.23462
      ],
      [
        1.94613,
        2.49914
      ]
    ],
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
          "tick": 120
        }
      ],
      "durationTicks": 155,
      "verifiedStars": 3,
      "expectedEvents": [
        "platform:belt"
      ]
    },
    "optimalCuts": 2,
    "prey": [
      -1.2,
      5.3
    ],
    "target": [
      3.292015537620914,
      1.989756387375911
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 1.8666666666666667
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.1833333333333336
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.033333333333333
      }
    ]
  },
  {
    "id": 29,
    "name": "Đá đánh nút mở cửa",
    "hint": "Thả hòn đá bên trái xuống nút. Đợi cửa trượt sang bên rồi thả ruồi. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
        "id": "rock",
        "type": "FallingRock",
        "role": "weight",
        "position": [
          -1.9,
          5.6
        ],
        "radius": 0.24
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.85,
          1.722522738854766
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -5.184203673205104
        }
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
        "id": "rock-rope",
        "body": "rock",
        "anchor": [
          -1.9,
          7.1
        ],
        "length": 1.5,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "rock-switch",
        "type": "PressureSwitch",
        "position": [
          -1.9,
          3
        ],
        "w": 0.8,
        "h": 0.2,
        "activates": [
          "door"
        ]
      },
      {
        "id": "door",
        "type": "MovingDoor",
        "position": [
          0,
          2.5
        ],
        "w": 3,
        "h": 0.25,
        "requires": "rock-switch",
        "offset": [
          3.4,
          0
        ],
        "openSpeed": 2
      },
      {
        "id": "rock-lane",
        "type": "WoodenBlock",
        "position": [
          -1.2,
          2
        ],
        "w": 0.2,
        "h": 1.4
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
          "id": "rock-rope",
          "tick": 0
        },
        {
          "kind": "cut",
          "id": "b",
          "tick": 50
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 120
        }
      ],
      "durationTicks": 193,
      "verifiedStars": 3,
      "expectedEvents": [
        "switch:rock-switch"
      ]
    },
    "optimalCuts": 3,
    "prey": [
      0,
      5.8
    ],
    "target": [
      -0.85,
      1.722522738854766
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 3.8666666666666667
      },
      {
        "index": 1,
        "from": 0,
        "until": 4.183333333333334
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.716666666666667
      }
    ]
  },
  {
    "id": 30,
    "name": "Ca cuối trong nhà kho",
    "hint": "Thả đối trọng mở đường và hòn đá bật nút. Đợi điện tắt rồi mới thả ruồi. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
    "special": true,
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
          -2.6,
          5.5
        ],
        "radius": 0.24
      },
      {
        "id": "rock",
        "type": "FallingRock",
        "role": "weight",
        "position": [
          2.6,
          5.5
        ],
        "radius": 0.24
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.85,
          1.1993525499260564
        ],
        "radius": 0.6,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -6.619203673205103
        }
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
          -2.6,
          7
        ],
        "length": 1.5,
        "type": "distance"
      },
      {
        "id": "rock-rope",
        "body": "rock",
        "anchor": [
          2.6,
          7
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
          -2.6,
          7
        ]
      },
      {
        "id": "lift-bar",
        "type": "WoodenBlock",
        "position": [
          0,
          4
        ],
        "w": 2.5,
        "h": 0.25,
        "linkWeight": "counterweight",
        "linkX": -1,
        "linkY": 0
      },
      {
        "id": "rock-switch",
        "type": "PressureSwitch",
        "position": [
          2.6,
          3
        ],
        "w": 0.8,
        "h": 0.2,
        "activates": [
          "door"
        ]
      },
      {
        "id": "door",
        "type": "MovingDoor",
        "position": [
          0,
          2.7
        ],
        "w": 3,
        "h": 0.25,
        "requires": "rock-switch",
        "offset": [
          3.4,
          0
        ],
        "openSpeed": 2
      },
      {
        "id": "electric",
        "type": "ElectricTrap",
        "position": [
          0,
          1.9
        ],
        "w": 2,
        "h": 0.2,
        "period": 3,
        "warningSeconds": 0.4,
        "activeSeconds": 1,
        "phase": 0.5
      }
    ],
    "stars": [
      [
        0,
        5.30959
      ],
      [
        0,
        4.68139
      ],
      [
        0,
        1.92318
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
          "id": "rock-rope",
          "tick": 25
        },
        {
          "kind": "cut",
          "id": "b",
          "tick": 80
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 155
        }
      ],
      "durationTicks": 234,
      "verifiedStars": 3,
      "expectedEvents": [
        "pulley:lift-bar",
        "switch:rock-switch"
      ]
    },
    "optimalCuts": 4,
    "prey": [
      0,
      5.8
    ],
    "target": [
      -0.85,
      1.1993525499260564
    ],
    "schemaVersion": 1,
    "timeLimit": 20,
    "winCondition": "all-prey-caught",
    "failConditions": [
      "timeout",
      "floor",
      "hazard",
      "rock",
      "order"
    ],
    "starWindows": [
      {
        "index": 0,
        "from": 0,
        "until": 4.483333333333333
      },
      {
        "index": 1,
        "from": 0,
        "until": 4.783333333333333
      },
      {
        "index": 2,
        "from": 0,
        "until": 5.433333333333334
      }
    ]
  }
];
