// Authored Hard campaign v3; offline3star proof and timing probes recorded.
export default [
  {
    "id": 31,
    "name": "Nhện qua cửa hang",
    "hint": "Quan sát nhện đi ngang cửa hang. Cắt tơ phụ rồi thả ruồi khi nhện quay lại. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
          -2.036100742832903,
          2.123179706337693
        ],
        "radius": 0.52,
        "motion": {
          "x": 1.15,
          "speed": 0.9019736842105261,
          "phase": -0.8945984100472084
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
      "durationTicks": 164,
      "verifiedStars": 3,
      "expectedEvents": []
    },
    "optimalCuts": 2,
    "prey": [
      -0.5,
      6
    ],
    "target": [
      -2.036100742832903,
      2.123179706337693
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
        "until": 3.416666666666667
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.716666666666667
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.216666666666667
      }
    ]
  },
  {
    "id": 32,
    "name": "Neo tơ trôi ngang",
    "hint": "Cắt tơ trái để neo đang trôi kéo ruồi qua mép đá. Đợi neo đưa ruồi sang phải rồi thả. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
          3.78240837883152,
          2.176993438997641
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -7.205796326794896
        }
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
          "speed": 0.48315789473684206,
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
      3.78240837883152,
      2.176993438997641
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
        "until": 2.1
      },
      {
        "index": 1,
        "from": 0,
        "until": 2.4833333333333334
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.2
      }
    ]
  },
  {
    "id": 33,
    "name": "Hai miệng hang",
    "hint": "Thả ruồi vào cổng tím. Cổng xanh đưa ruồi sang khoang bên phải. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
          1.5499999999999998,
          2.110524627873183
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -4.309203673205103
        }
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
        "id": "entry",
        "type": "TeleportPortal",
        "position": [
          0,
          4.3
        ],
        "radius": 0.38,
        "pair": "exit",
        "velocityRotation": 0
      },
      {
        "id": "exit",
        "type": "TeleportPortal",
        "position": [
          2.4,
          4.4
        ],
        "radius": 0.38,
        "pair": "entry"
      },
      {
        "id": "divider",
        "type": "CrystalObstacle",
        "position": [
          1.2,
          3.5
        ],
        "w": 0.35,
        "h": 4.6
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
        2.4,
        2.73915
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
      "durationTicks": 168,
      "verifiedStars": 3,
      "expectedEvents": [
        "teleport:entry"
      ]
    },
    "optimalCuts": 2,
    "prey": [
      0,
      6
    ],
    "target": [
      1.5499999999999998,
      2.110524627873183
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
        "until": 3.5833333333333335
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.8833333333333333
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.316666666666666
      }
    ]
  },
  {
    "id": 34,
    "name": "Cổng bẻ hướng",
    "hint": "Cổng tím xoay đà rơi sang phải. Thả ruồi rồi theo đường cong qua khe đá. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
    "special": false,
    "bodies": [
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          -2,
          6
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          1.9594829313878117,
          2.9929226590489098
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -7.275796326794897
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          -2,
          7.4
        ],
        "length": 1.4000000000000004,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -2.9,
          7.3
        ],
        "length": 1.8311388300841895,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "entry",
        "type": "TeleportPortal",
        "position": [
          -2,
          4.5
        ],
        "radius": 0.38,
        "pair": "exit",
        "velocityRotation": 1.5707963267948966
      },
      {
        "id": "exit",
        "type": "TeleportPortal",
        "position": [
          -0.5,
          3.7
        ],
        "radius": 0.38,
        "pair": "entry"
      },
      {
        "id": "wall",
        "type": "CrystalObstacle",
        "position": [
          -1.15,
          2.2
        ],
        "w": 0.25,
        "h": 2.3
      }
    ],
    "stars": [
      [
        -2,
        5.47311
      ],
      [
        -0.42456,
        3.698
      ],
      [
        0.57058,
        3.38702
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
      "durationTicks": 163,
      "verifiedStars": 3,
      "expectedEvents": [
        "teleport:entry"
      ]
    },
    "optimalCuts": 2,
    "prey": [
      -2,
      6
    ],
    "target": [
      1.9594829313878117,
      2.9929226590489098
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
        "until": 3.5833333333333335
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.9166666666666665
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.183333333333334
      }
    ]
  },
  {
    "id": 35,
    "name": "Đá treo sắp rơi",
    "hint": "Tơ hồng dưới hòn đá báo trước nhịp rơi. Đợi đá rơi khỏi đường rồi thả ruồi. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
    "special": false,
    "bodies": [
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          0,
          6
        ]
      },
      {
        "id": "rock",
        "type": "FallingRock",
        "role": "weight",
        "position": [
          0,
          3.9
        ],
        "radius": 0.35,
        "visualStyle": "cave-warning"
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -0.85,
          1.8203465561192458
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -6.479203673205104
        }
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
      },
      {
        "id": "rock-timer",
        "body": "rock",
        "anchor": [
          0,
          7.6
        ],
        "length": 3.7,
        "type": "fragile",
        "breakAfter": 1.2,
        "visualStyle": "cave-warning",
        "warningSeconds": 1
      }
    ],
    "objects": [
      {
        "id": "left-pillar",
        "type": "CrystalObstacle",
        "position": [
          -1.1,
          2.5
        ],
        "w": 0.35,
        "h": 2
      },
      {
        "id": "right-pillar",
        "type": "CrystalObstacle",
        "position": [
          1.1,
          2.5
        ],
        "w": 0.35,
        "h": 2
      }
    ],
    "stars": [
      [
        0,
        5.43533
      ],
      [
        0,
        4.88139
      ],
      [
        0,
        2.50968
      ]
    ],
    "solution": {
      "actions": [
        {
          "kind": "cut",
          "id": "b",
          "tick": 25
        },
        {
          "kind": "cut",
          "id": "a",
          "tick": 155
        }
      ],
      "durationTicks": 230,
      "verifiedStars": 3,
      "expectedEvents": [
        "ropeBreak:rock-timer"
      ]
    },
    "optimalCuts": 2,
    "prey": [
      0,
      6
    ],
    "target": [
      -0.85,
      1.8203465561192458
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
        "until": 4.533333333333333
      },
      {
        "index": 1,
        "from": 0,
        "until": 4.783333333333333
      },
      {
        "index": 2,
        "from": 0,
        "until": 5.35
      }
    ]
  },
  {
    "id": 36,
    "name": "Giọt tơ ngược trọng lực",
    "hint": "Rơi qua tinh thể đảo trọng lực. Ruồi chậm lại rồi bay lên nhện ở trần hang. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
          -1.65,
          6.6716762066936095
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -8.999203673205104
        }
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
      -1.65,
      6.6716762066936095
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
        "until": 3.5833333333333335
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.8833333333333333
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.1
      }
    ]
  },
  {
    "id": 37,
    "name": "Sợi tơ hồng cuối cùng",
    "hint": "Cắt hai tơ chống hai bên. Tơ hồng còn lại giữ ruồi rồi tự đứt sau nhịp cảnh báo. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
          -1.75,
          1.9725731745040183
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -5.324203673205104
        }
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
      -1.75,
      1.9725731745040183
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
        "until": 4.016666666666667
      },
      {
        "index": 1,
        "from": 0,
        "until": 4.316666666666666
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.783333333333333
      }
    ]
  },
  {
    "id": 38,
    "name": "Khe đá di động",
    "hint": "Theo nhịp hai mỏm đá. Thả ruồi khi khe đá đi qua đường rơi. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
          -0.85,
          1.8203465561192458
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -7.004203673205103
        }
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
          "speed": 0.6197368421052631,
          "phase": 0.8799999999999999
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
          "speed": 0.6197368421052631,
          "phase": 0.8799999999999999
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
      -0.85,
      1.8203465561192458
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
        "until": 4.75
      },
      {
        "index": 1,
        "from": 0,
        "until": 5.05
      },
      {
        "index": 2,
        "from": 0,
        "until": 5.583333333333334
      }
    ]
  },
  {
    "id": 39,
    "name": "Ba đốm sáng tắt dần",
    "hint": "Ba sao sẽ tắt lần lượt. Thả ruồi qua khe ngay sau khi cắt tơ phụ. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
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
          -0.15000000000000002,
          2.116940216316504
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.85,
          "speed": 2.1,
          "phase": -3.364203673205104
        }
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
        "until": 3.033333333333333
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.283333333333333
      },
      {
        "index": 2,
        "from": 0,
        "until": 3.85
      }
    ],
    "prey": [
      0.7,
      6.4
    ],
    "target": [
      -0.15000000000000002,
      2.116940216316504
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
    ]
  },
  {
    "id": 40,
    "name": "Nhện ở trần hang",
    "hint": "Cắt tơ phụ rồi thả ruồi qua cổng. Tinh thể xanh đảo trọng lực; nhện đang đợi trên trần. Canh nhịp nhện di chuyển. Sao chỉ sáng trong thời gian ngắn.",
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
    "contentVersion": "hard-v3",
    "special": true,
    "bodies": [
      {
        "id": "fly",
        "type": "Fly",
        "position": [
          -2.2,
          6
        ]
      }
    ],
    "targets": [
      {
        "id": "spider",
        "position": [
          -3.128749889884274,
          7.0108254265733265
        ],
        "radius": 0.52,
        "motion": {
          "x": 0.8,
          "speed": 0.75,
          "phase": -2.279203673205103
        }
      }
    ],
    "ropes": [
      {
        "id": "a",
        "body": "fly",
        "anchor": [
          -2.2,
          7.4
        ],
        "length": 1.4000000000000004,
        "type": "distance"
      },
      {
        "id": "b",
        "body": "fly",
        "anchor": [
          -3.1,
          7.3
        ],
        "length": 1.8311388300841895,
        "type": "distance"
      },
      {
        "id": "c",
        "body": "fly",
        "anchor": [
          -1.3,
          7.4
        ],
        "length": 2.0643316977093242,
        "type": "distance"
      }
    ],
    "objects": [
      {
        "id": "entry",
        "type": "TeleportPortal",
        "position": [
          -2.2,
          4.5
        ],
        "radius": 0.38,
        "pair": "exit",
        "velocityRotation": 0
      },
      {
        "id": "exit",
        "type": "TeleportPortal",
        "position": [
          1.3,
          4.3
        ],
        "radius": 0.38,
        "pair": "entry"
      },
      {
        "id": "gravity",
        "type": "GravitySwitch",
        "position": [
          1.3,
          2.6
        ],
        "w": 1,
        "h": 0.24,
        "gravity": [
          0,
          4.8
        ]
      },
      {
        "id": "divider",
        "type": "CrystalObstacle",
        "position": [
          -0.2,
          3.6
        ],
        "w": 0.35,
        "h": 4.3
      }
    ],
    "stars": [
      [
        -2.2,
        5.47311
      ],
      [
        1.3,
        4.22256
      ],
      [
        1.3,
        3.60398
      ]
    ],
    "solution": {
      "actions": [
        {
          "kind": "cut",
          "id": "c",
          "tick": 15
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
      "durationTicks": 308,
      "verifiedStars": 3,
      "expectedEvents": [
        "teleport:entry",
        "gravity:gravity"
      ]
    },
    "optimalCuts": 3,
    "prey": [
      -2.2,
      6
    ],
    "target": [
      -3.128749889884274,
      7.0108254265733265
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
        "until": 3.5833333333333335
      },
      {
        "index": 1,
        "from": 0,
        "until": 3.9166666666666665
      },
      {
        "index": 2,
        "from": 0,
        "until": 4.033333333333333
      }
    ]
  }
];
