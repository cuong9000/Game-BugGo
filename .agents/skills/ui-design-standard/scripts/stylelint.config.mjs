// Kiểm tra tĩnh TOK-1, TOK-2, TYP-1, MOT-1 (reference/constraints.md). Chỉ dùng rule có sẵn của stylelint.
// Copy vào dự án: npm i -D stylelint && npx stylelint "src/**/*.css"
// File token (tokens.css / variables.css) được miễn các rule cấm giá trị cứng.
const SPACE = '(0|4|8|12|16|24|32|40|48|64|80|96|120|160)px';
const SPACE_VAL = `(0|auto|${SPACE}|-${SPACE}|var\\(--[\\w-]+\\)|calc\\(.+\\)|inherit|initial|unset)`;
const spaceList = new RegExp(`^${SPACE_VAL}(\\s+${SPACE_VAL})*$`);
const tokenOnly = /^(var\(--[\w-]+\)|inherit|initial|unset|currentColor|transparent|none|0)$/;

export default {
  rules: {
    // TOK-2: màu chỉ lấy từ token
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'oklch', 'lab'],
    'declaration-property-value-allowed-list': {
      // TOK-1: spacing nằm trong thang
      '/^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(-|$)/': [spaceList],
      // TOK-2 / TYP-1: typography, radius, shadow, font-family qua token
      '/^(font-size|font-family|border-radius|box-shadow|line-height)$/': [tokenOnly],
      // MOT-1: 150–400ms hoặc token
      '/^(transition-duration|animation-duration)$/': [/^(var\(--[\w-]+\)|0s|(1[5-9]\d|[23]\d\d|400)ms)(,\s*(var\(--[\w-]+\)|0s|(1[5-9]\d|[23]\d\d|400)ms))*$/],
    },
  },
  overrides: [
    {
      files: ['**/tokens.css', '**/variables.css', '**/theme.css', '**/*.tokens.css'],
      rules: {
        'color-no-hex': null, 'color-named': null, 'function-disallowed-list': null,
        'declaration-property-value-allowed-list': null,
      },
    },
  ],
};
