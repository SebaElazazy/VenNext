/* @ds-bundle: {"format":4,"namespace":"LunetraDesignSystem_3740e0","components":[{"name":"Button","sourcePath":"components/actions/Button.jsx"},{"name":"IconButton","sourcePath":"components/actions/IconButton.jsx"},{"name":"Badge","sourcePath":"components/display/Badge.jsx"},{"name":"Callout","sourcePath":"components/display/Callout.jsx"},{"name":"GlassCard","sourcePath":"components/display/GlassCard.jsx"},{"name":"MetricCard","sourcePath":"components/display/MetricCard.jsx"},{"name":"Stat","sourcePath":"components/display/Stat.jsx"},{"name":"Tag","sourcePath":"components/display/Tag.jsx"},{"name":"Dialog","sourcePath":"components/feedback/Dialog.jsx"},{"name":"Toast","sourcePath":"components/feedback/Toast.jsx"},{"name":"Tooltip","sourcePath":"components/feedback/Tooltip.jsx"},{"name":"Checkbox","sourcePath":"components/forms/Checkbox.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Radio","sourcePath":"components/forms/Radio.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"},{"name":"Icon","sourcePath":"components/icons/Icon.jsx"},{"name":"NavBar","sourcePath":"components/navigation/NavBar.jsx"},{"name":"Tabs","sourcePath":"components/navigation/Tabs.jsx"}],"sourceHashes":{"components/actions/Button.jsx":"6072204f3e58","components/actions/IconButton.jsx":"7e57c59f09f0","components/display/Badge.jsx":"bb1fcaaf099c","components/display/Callout.jsx":"4e5b39f43bf5","components/display/GlassCard.jsx":"08440685c4cb","components/display/MetricCard.jsx":"f861e8e0f9a8","components/display/Stat.jsx":"199364b2363d","components/display/Tag.jsx":"5457758881c3","components/feedback/Dialog.jsx":"d29dac178909","components/feedback/Toast.jsx":"9c2485773f8d","components/feedback/Tooltip.jsx":"ecdc946efe1b","components/forms/Checkbox.jsx":"dbf4164d8019","components/forms/Input.jsx":"0981b94bdfe9","components/forms/Radio.jsx":"36abdf77f9ff","components/forms/Select.jsx":"d402165280dd","components/forms/Switch.jsx":"ffad7e3986c8","components/icons/Icon.jsx":"2f022633c384","components/navigation/NavBar.jsx":"2f80b0ea52da","components/navigation/Tabs.jsx":"a7f90f0be90e","slides/slides.jsx":"d0c55b0cb31c","ui_kits/website/Sections.jsx":"86f6d8f73a3d","ui_kits/website/SignupDialog.jsx":"6f4847e18e33"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.LunetraDesignSystem_3740e0 = window.LunetraDesignSystem_3740e0 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/display/Badge.jsx
try { (() => {
const C = {
  neutral: 'var(--white)',
  accent: 'var(--blue-300)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)'
};
function Badge({
  children,
  tone = 'neutral',
  size = 'md',
  dot = true,
  style
}) {
  const h = size === 'sm' ? 28 : size === 'lg' ? 52 : 40;
  const c = C[tone];
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: size === 'lg' ? 14 : 10,
      height: h,
      padding: '0 ' + (size === 'lg' ? 24 : size === 'sm' ? 12 : 18) + 'px',
      borderRadius: 'var(--radius-pill)',
      background: 'var(--surface-pill)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--shadow-pill)',
      backdropFilter: 'var(--blur-glass)',
      WebkitBackdropFilter: 'var(--blur-glass)',
      font: '400 ' + (size === 'sm' ? 12 : size === 'lg' ? 16 : 14) + 'px/1 var(--font-sans)',
      color: 'var(--text-primary)',
      whiteSpace: 'nowrap',
      ...style
    }
  }, dot && /*#__PURE__*/React.createElement("span", {
    style: {
      width: size === 'sm' ? 7 : 10,
      height: size === 'sm' ? 7 : 10,
      borderRadius: '50%',
      background: c,
      boxShadow: '0 0 10px ' + c
    }
  }), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Badge.jsx", error: String((e && e.message) || e) }); }

// components/display/Callout.jsx
try { (() => {
function Callout({
  label,
  text,
  direction = 'down',
  length = 56,
  style
}) {
  const line = /*#__PURE__*/React.createElement("span", {
    style: {
      width: 1,
      height: length,
      background: direction === 'down' ? 'linear-gradient(var(--white-a10),var(--white-a64))' : 'linear-gradient(var(--white-a64),var(--white-a10))',
      marginLeft: 5
    }
  });
  const node = /*#__PURE__*/React.createElement("span", {
    style: {
      width: 11,
      height: 11,
      borderRadius: '50%',
      background: 'var(--white)',
      boxShadow: 'var(--shadow-node)',
      flexShrink: 0
    }
  });
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      flexDirection: 'column',
      gap: 10,
      ...style
    }
  }, direction === 'down' && line, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 14
    }
  }, node, /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: -3
    }
  }, label && /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-body)',
      color: 'var(--text-primary)'
    }
  }, label), text && /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-small)',
      color: 'var(--text-secondary)',
      maxWidth: 180
    }
  }, text))), direction === 'up' && line);
}
Object.assign(__ds_scope, { Callout });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Callout.jsx", error: String((e && e.message) || e) }); }

// components/display/GlassCard.jsx
try { (() => {
function GlassCard({
  children,
  padding = 20,
  radius = 'var(--radius-lg)',
  tone = 'glass',
  interactive = false,
  onClick,
  style
}) {
  const [h, setH] = React.useState(false);
  const t = {
    glass: {
      background: 'var(--surface-glass)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--shadow-glass)',
      backdropFilter: 'var(--blur-glass)',
      WebkitBackdropFilter: 'var(--blur-glass)'
    },
    solid: {
      background: 'var(--bg-raised)',
      border: '1px solid var(--border-hairline)'
    },
    outline: {
      background: 'transparent',
      border: '1px solid var(--border-hairline)'
    }
  }[tone];
  return /*#__PURE__*/React.createElement("div", {
    onClick: onClick,
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false),
    style: {
      position: 'relative',
      borderRadius: radius,
      padding,
      color: 'var(--text-primary)',
      cursor: interactive ? 'pointer' : undefined,
      transform: interactive && h ? 'translateY(-2px)' : 'none',
      transition: 'transform var(--dur-base) var(--ease-out),border-color var(--dur-base)',
      ...t,
      ...(interactive && h ? {
        borderColor: 'var(--border-strong)'
      } : {}),
      ...style
    }
  }, children);
}
Object.assign(__ds_scope, { GlassCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/GlassCard.jsx", error: String((e && e.message) || e) }); }

// components/display/MetricCard.jsx
try { (() => {
function MetricCard({
  title = 'Performance',
  value,
  caption,
  data = [2, 3, 2.4, 1.8, 3.6, 5.2, 4.4, 2.8, 3.4],
  width = 220,
  style
}) {
  const w = 180,
    h = 70,
    mx = Math.max(...data),
    mn = Math.min(...data);
  const pts = data.map((v, i) => [i / (data.length - 1) * w, h - (v - mn) / (mx - mn || 1) * (h - 8) - 4]);
  let d = 'M' + pts[0].join(',');
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1],
      [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ' C' + cx + ',' + y0 + ' ' + cx + ',' + y1 + ' ' + x1 + ',' + y1;
  }
  return /*#__PURE__*/React.createElement(__ds_scope.GlassCard, {
    padding: 18,
    radius: "var(--radius-xl)",
    style: {
      width,
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 22,
      height: 22,
      borderRadius: '50%',
      background: 'var(--white)',
      boxShadow: '0 0 14px rgba(255,255,255,.5)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-body)'
    }
  }, title)), /*#__PURE__*/React.createElement("svg", {
    viewBox: '0 0 ' + w + ' ' + h,
    width: "100%",
    height: h,
    style: {
      display: 'block',
      margin: '18px 0 6px',
      overflow: 'visible'
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: d,
    fill: "none",
    stroke: "var(--signal)",
    strokeWidth: "1.5",
    strokeLinecap: "round"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'right'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '300 18px/1 var(--font-sans)'
    }
  }, value), caption && /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-micro)',
      color: 'var(--text-muted)',
      marginTop: 4
    }
  }, caption)));
}
Object.assign(__ds_scope, { MetricCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/MetricCard.jsx", error: String((e && e.message) || e) }); }

// components/display/Stat.jsx
try { (() => {
function Stat({
  value,
  unit,
  label,
  size = 'md',
  align = 'left',
  style
}) {
  const fs = size === 'lg' ? 64 : size === 'sm' ? 24 : 40;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      alignItems: align === 'center' ? 'center' : 'flex-start',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '300 ' + fs + 'px/1 var(--font-sans)',
      letterSpacing: '-0.035em',
      color: 'var(--text-primary)'
    }
  }, value), unit && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-micro)',
      color: 'var(--text-secondary)'
    }
  }, unit)), label && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-small)',
      color: 'var(--text-muted)'
    }
  }, label));
}
Object.assign(__ds_scope, { Stat });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Stat.jsx", error: String((e && e.message) || e) }); }

// components/display/Tag.jsx
try { (() => {
function Tag({
  children,
  selected = false,
  onClick,
  onRemove,
  style
}) {
  return /*#__PURE__*/React.createElement("span", {
    onClick: onClick,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      height: 28,
      padding: '0 12px',
      borderRadius: 'var(--radius-pill)',
      font: '400 12px/1 var(--font-sans)',
      letterSpacing: 0,
      cursor: onClick ? 'pointer' : undefined,
      background: selected ? 'var(--white)' : 'transparent',
      color: selected ? 'var(--ink-900)' : 'var(--text-secondary)',
      border: '1px solid ' + (selected ? 'var(--white)' : 'var(--border-glass)'),
      transition: 'all var(--dur-fast)',
      ...style
    }
  }, children, onRemove && /*#__PURE__*/React.createElement("span", {
    onClick: e => {
      e.stopPropagation();
      onRemove();
    },
    style: {
      cursor: 'pointer',
      opacity: .6,
      marginRight: -4
    }
  }, "\xD7"));
}
Object.assign(__ds_scope, { Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Tag.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Tooltip.jsx
try { (() => {
function Tooltip({
  content,
  children,
  placement = 'top',
  open
}) {
  const [h, setH] = React.useState(false);
  const show = open ?? h;
  const pos = placement === 'bottom' ? {
    top: 'calc(100% + 8px)'
  } : {
    bottom: 'calc(100% + 8px)'
  };
  return /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative',
      display: 'inline-flex'
    },
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false)
  }, children, /*#__PURE__*/React.createElement("span", {
    role: "tooltip",
    style: {
      position: 'absolute',
      left: '50%',
      ...pos,
      transform: 'translateX(-50%) translateY(' + (show ? 0 : 4) + 'px)',
      opacity: show ? 1 : 0,
      pointerEvents: 'none',
      whiteSpace: 'nowrap',
      padding: '7px 12px',
      borderRadius: 'var(--radius-sm)',
      background: 'rgba(240,245,252,.96)',
      color: 'var(--ink-900)',
      font: '400 12px/1.2 var(--font-sans)',
      boxShadow: '0 8px 24px rgba(0,0,0,.4)',
      transition: 'opacity var(--dur-fast),transform var(--dur-base) var(--ease-out)',
      zIndex: 20
    }
  }, content));
}
Object.assign(__ds_scope, { Tooltip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Tooltip.jsx", error: String((e && e.message) || e) }); }

// components/forms/Radio.jsx
try { (() => {
function Radio({
  name,
  options = [],
  value,
  defaultValue,
  onChange,
  direction = 'column',
  style
}) {
  const [i, setI] = React.useState(defaultValue);
  const cur = value ?? i;
  return /*#__PURE__*/React.createElement("div", {
    role: "radiogroup",
    style: {
      display: 'flex',
      flexDirection: direction,
      gap: direction === 'row' ? 20 : 12,
      ...style
    }
  }, options.map(o => {
    const v = typeof o === 'string' ? o : o.value;
    const l = typeof o === 'string' ? o : o.label;
    const on = cur === v;
    return /*#__PURE__*/React.createElement("label", {
      key: v,
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        cursor: 'pointer',
        font: 'var(--type-body)',
        color: on ? 'var(--text-primary)' : 'var(--text-secondary)'
      }
    }, /*#__PURE__*/React.createElement("input", {
      type: "radio",
      name: name,
      value: v,
      checked: on,
      onChange: () => {
        setI(v);
        onChange && onChange(v);
      },
      style: {
        position: 'absolute',
        opacity: 0,
        width: 0,
        height: 0
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        width: 20,
        height: 20,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        border: '1px solid ' + (on ? 'var(--white-a64)' : 'var(--border-strong)')
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 10,
        height: 10,
        borderRadius: '50%',
        background: 'var(--white)',
        boxShadow: '0 0 10px rgba(255,255,255,.6)',
        transform: on ? 'scale(1)' : 'scale(0)',
        transition: 'transform var(--dur-base) var(--ease-out)'
      }
    })), l);
  }));
}
Object.assign(__ds_scope, { Radio });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Radio.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function Switch({
  label,
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  style
}) {
  const [i, setI] = React.useState(defaultChecked);
  const on = checked ?? i;
  const t = () => {
    if (disabled) return;
    setI(!on);
    onChange && onChange(!on);
  };
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .45 : 1,
      font: 'var(--type-body)',
      ...style
    },
    onClick: e => {
      e.preventDefault();
      t();
    }
  }, /*#__PURE__*/React.createElement("span", {
    role: "switch",
    "aria-checked": on,
    style: {
      width: 44,
      height: 26,
      borderRadius: 999,
      padding: 3,
      background: on ? 'var(--blue-500)' : 'var(--white-a10)',
      border: '1px solid ' + (on ? 'rgba(255,255,255,.2)' : 'var(--border-glass)'),
      boxShadow: on ? '0 0 18px rgba(74,147,224,.45)' : 'none',
      transition: 'background var(--dur-base) var(--ease-out)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      width: 18,
      height: 18,
      borderRadius: '50%',
      background: 'var(--white)',
      transform: on ? 'translateX(18px)' : 'none',
      transition: 'transform var(--dur-base) var(--ease-out)'
    }
  })), label);
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

// components/icons/Icon.jsx
try { (() => {
// Lucide icon paths (ISC license), 24×24, stroke 1.5 default.
const P = {
  'chevron-right': ['m9 18 6-6-6-6'],
  'chevron-left': ['m15 18-6-6 6-6'],
  'chevron-down': ['m6 9 6 6 6-6'],
  'arrow-right': ['M5 12h14', 'm12 5 7 7-7 7'],
  'arrow-up-right': ['M7 7h10v10', 'M7 17 17 7'],
  'arrow-down-left': ['M17 7 7 17', 'M17 17H7V7'],
  'check': ['M20 6 9 17l-5-5'],
  'x': ['M18 6 6 18', 'm6 6 12 12'],
  'plus': ['M5 12h14', 'M12 5v14'],
  'minus': ['M5 12h14'],
  'search': ['m21 21-4.34-4.34', {
    c: [11, 11, 8]
  }],
  'info': [{
    c: [12, 12, 10]
  }, 'M12 16v-4', 'M12 8h.01'],
  'alert': [{
    c: [12, 12, 10]
  }, 'M12 8v4', 'M12 16h.01'],
  'shield': ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z', 'm9 12 2 2 4-4'],
  'wallet': ['M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1', 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4'],
  'card': [{
    r: [2, 5, 20, 14, 2]
  }, 'M2 10h20'],
  'bell': ['M10.27 21a2 2 0 0 0 3.46 0', 'M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33'],
  'menu': ['M4 12h16', 'M4 6h16', 'M4 18h16'],
  'lock': [{
    r: [3, 11, 18, 11, 2]
  }, 'M7 11V7a5 5 0 0 1 10 0v4'],
  'trending-up': ['M16 7h6v6', 'm22 7-8.5 8.5-5-5L2 17'],
  'send': ['M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.03.94l7.93 3.18a2 2 0 0 1 1.11 1.11z', 'm21.85 2.15-10.94 10.93'],
  'user': ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', {
    c: [12, 7, 4]
  }],
  'settings': ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M2 14h4', 'M10 8h4', 'M18 16h4'],
  'zap': ['M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'],
  'globe': [{
    c: [12, 12, 10]
  }, 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20']
};
function Icon({
  name = 'chevron-right',
  size = 20,
  strokeWidth = 1.5,
  color = 'currentColor',
  style
}) {
  const d = P[name] || [];
  return /*#__PURE__*/React.createElement("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    style: {
      flexShrink: 0,
      display: 'block',
      ...style
    },
    "aria-hidden": "true"
  }, d.map((p, i) => typeof p === 'string' ? /*#__PURE__*/React.createElement("path", {
    key: i,
    d: p
  }) : p.c ? /*#__PURE__*/React.createElement("circle", {
    key: i,
    cx: p.c[0],
    cy: p.c[1],
    r: p.c[2]
  }) : /*#__PURE__*/React.createElement("rect", {
    key: i,
    x: p.r[0],
    y: p.r[1],
    width: p.r[2],
    height: p.r[3],
    rx: p.r[4]
  })));
}
Icon.names = Object.keys(P);
Object.assign(__ds_scope, { Icon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/icons/Icon.jsx", error: String((e && e.message) || e) }); }

// components/actions/Button.jsx
try { (() => {
const H = {
  sm: 36,
  md: 48,
  lg: 58
};
const PX = {
  sm: 16,
  md: 22,
  lg: 28
};
const FS = {
  sm: 13,
  md: 14,
  lg: 16
};
function Button({
  children,
  variant = 'glass',
  size = 'md',
  arrow = false,
  dot = false,
  icon,
  disabled = false,
  fullWidth = false,
  onClick,
  type = 'button',
  style
}) {
  const [h, setH] = React.useState(false);
  const [a, setA] = React.useState(false);
  const v = {
    glass: {
      background: h ? 'rgba(44,52,66,.8)' : 'var(--surface-pill)',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--shadow-pill)',
      backdropFilter: 'var(--blur-glass)',
      WebkitBackdropFilter: 'var(--blur-glass)'
    },
    solid: {
      background: h ? 'var(--blue-100)' : 'var(--white)',
      color: 'var(--text-on-light)',
      border: '1px solid transparent'
    },
    accent: {
      background: h ? 'var(--blue-400)' : 'var(--blue-500)',
      color: 'var(--white)',
      border: '1px solid rgba(255,255,255,.18)',
      boxShadow: h ? 'var(--shadow-glow-blue)' : 'inset 0 1px 0 rgba(255,255,255,.2)'
    },
    ghost: {
      background: h ? 'var(--white-a06)' : 'transparent',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-glass)'
    }
  }[variant];
  const disc = size === 'sm' ? 24 : size === 'lg' ? 36 : 30;
  return /*#__PURE__*/React.createElement("button", {
    type: type,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setH(true),
    onMouseLeave: () => {
      setH(false);
      setA(false);
    },
    onMouseDown: () => setA(true),
    onMouseUp: () => setA(false),
    style: {
      display: fullWidth ? 'flex' : 'inline-flex',
      width: fullWidth ? '100%' : undefined,
      alignItems: 'center',
      justifyContent: arrow ? 'space-between' : 'center',
      gap: 12,
      height: H[size],
      paddingLeft: dot ? PX[size] - 4 : PX[size],
      paddingRight: arrow ? (H[size] - disc) / 2 : PX[size],
      borderRadius: 'var(--radius-pill)',
      font: '400 ' + FS[size] + 'px/1 var(--font-sans)',
      letterSpacing: '-0.01em',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .4 : 1,
      transform: a ? 'scale(.98)' : 'none',
      transition: 'background var(--dur-base) var(--ease-out),box-shadow var(--dur-base) var(--ease-out),transform var(--dur-fast) var(--ease-out)',
      ...v,
      ...style
    }
  }, dot && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: variant === 'solid' ? 'var(--ink-900)' : 'var(--white)',
      boxShadow: variant === 'solid' ? 'none' : '0 0 10px rgba(255,255,255,.6)'
    }
  }), icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 18
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      paddingRight: arrow ? 8 : 0
    }
  }, children), arrow && /*#__PURE__*/React.createElement("span", {
    style: {
      width: disc,
      height: disc,
      borderRadius: '50%',
      display: 'grid',
      placeItems: 'center',
      background: variant === 'solid' ? 'var(--ink-900)' : 'var(--white)',
      color: variant === 'solid' ? 'var(--white)' : 'var(--ink-900)',
      transform: h ? 'translateX(2px)' : 'none',
      transition: 'transform var(--dur-base) var(--ease-out)'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-right",
    size: disc * 0.55,
    strokeWidth: 2
  })));
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/Button.jsx", error: String((e && e.message) || e) }); }

// components/actions/IconButton.jsx
try { (() => {
function IconButton({
  icon = 'chevron-right',
  variant = 'glass',
  size = 44,
  label,
  disabled = false,
  onClick,
  style
}) {
  const [h, setH] = React.useState(false);
  const v = {
    glass: {
      background: h ? 'rgba(44,52,66,.8)' : 'var(--surface-pill)',
      color: 'var(--white)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--shadow-pill)',
      backdropFilter: 'var(--blur-glass)'
    },
    solid: {
      background: h ? 'var(--blue-100)' : 'var(--white)',
      color: 'var(--ink-900)',
      border: '1px solid transparent'
    },
    ghost: {
      background: h ? 'var(--white-a06)' : 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid transparent'
    }
  }[variant];
  return /*#__PURE__*/React.createElement("button", {
    "aria-label": label,
    title: label,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false),
    style: {
      width: size,
      height: size,
      borderRadius: '50%',
      display: 'inline-grid',
      placeItems: 'center',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .4 : 1,
      padding: 0,
      transition: 'background var(--dur-base) var(--ease-out)',
      ...v,
      ...style
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: Math.round(size * 0.42),
    strokeWidth: variant === 'solid' ? 2 : 1.5
  }));
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Dialog.jsx
try { (() => {
function Dialog({
  open = true,
  title,
  children,
  footer,
  onClose,
  width = 420,
  inline = false
}) {
  if (!open) return null;
  const panel = /*#__PURE__*/React.createElement("div", {
    role: "dialog",
    "aria-modal": "true",
    style: {
      width,
      maxWidth: '100%',
      borderRadius: 'var(--radius-xl)',
      padding: 28,
      background: 'linear-gradient(180deg,rgba(24,36,56,.92),rgba(10,18,32,.94))',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--shadow-float),inset 0 1px 0 rgba(255,255,255,.12)',
      backdropFilter: 'var(--blur-glass)',
      color: 'var(--text-primary)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 16,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '300 26px/1.15 var(--font-sans)',
      letterSpacing: '-0.03em'
    }
  }, title), onClose && /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    icon: "x",
    variant: "ghost",
    size: 32,
    label: "Close",
    onClick: onClose
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-body)',
      color: 'var(--text-secondary)'
    }
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 10,
      marginTop: 24
    }
  }, footer));
  if (inline) return panel;
  return /*#__PURE__*/React.createElement("div", {
    onClick: e => {
      if (e.target === e.currentTarget && onClose) onClose();
    },
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      display: 'grid',
      placeItems: 'center',
      padding: 24,
      background: 'rgba(3,5,9,.6)',
      backdropFilter: 'var(--blur-soft)'
    }
  }, panel);
}
Object.assign(__ds_scope, { Dialog });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Dialog.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Toast.jsx
try { (() => {
const C = {
  info: 'var(--blue-300)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)'
};
const I = {
  info: 'info',
  success: 'check',
  warning: 'alert',
  danger: 'alert'
};
function Toast({
  title,
  message,
  tone = 'info',
  onClose,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    role: "status",
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      width: 340,
      maxWidth: '100%',
      padding: '14px 16px',
      borderRadius: 'var(--radius-lg)',
      background: 'var(--surface-pill)',
      border: '1px solid var(--border-glass)',
      boxShadow: 'var(--shadow-pill)',
      backdropFilter: 'var(--blur-glass)',
      WebkitBackdropFilter: 'var(--blur-glass)',
      color: 'var(--text-primary)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 28,
      height: 28,
      borderRadius: '50%',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--white-a06)',
      color: C[tone],
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: I[tone],
    size: 16,
    strokeWidth: 2
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-body)'
    }
  }, title), message && /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-small)',
      color: 'var(--text-secondary)'
    }
  }, message)), onClose && /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    "aria-label": "Dismiss",
    style: {
      background: 'none',
      border: 0,
      color: 'var(--text-muted)',
      cursor: 'pointer',
      padding: 2
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "x",
    size: 16
  })));
}
Object.assign(__ds_scope, { Toast });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Toast.jsx", error: String((e && e.message) || e) }); }

// components/forms/Checkbox.jsx
try { (() => {
function Checkbox({
  label,
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  style
}) {
  const [i, setI] = React.useState(defaultChecked);
  const on = checked ?? i;
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .45 : 1,
      font: 'var(--type-body)',
      color: 'var(--text-primary)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: on,
    disabled: disabled,
    onChange: e => {
      setI(e.target.checked);
      onChange && onChange(e.target.checked);
    },
    style: {
      position: 'absolute',
      opacity: 0,
      width: 0,
      height: 0
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 20,
      height: 20,
      borderRadius: 6,
      display: 'grid',
      placeItems: 'center',
      background: on ? 'var(--white)' : 'var(--white-a03)',
      border: '1px solid ' + (on ? 'var(--white)' : 'var(--border-strong)'),
      color: 'var(--ink-900)',
      transition: 'background var(--dur-fast)'
    }
  }, on && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "check",
    size: 14,
    strokeWidth: 2.5
  })), label);
}
Object.assign(__ds_scope, { Checkbox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
const wrap = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8
};
const lab = {
  font: 'var(--type-small)',
  color: 'var(--text-secondary)'
};
const hintS = e => ({
  font: 'var(--type-micro)',
  color: e ? 'var(--danger)' : 'var(--text-muted)'
});
function Input({
  label,
  placeholder,
  value,
  defaultValue,
  onChange,
  type = 'text',
  icon,
  suffix,
  hint,
  error,
  disabled = false,
  size = 'md',
  style
}) {
  const [f, setF] = React.useState(false);
  const h = size === 'sm' ? 38 : size === 'lg' ? 56 : 46;
  return /*#__PURE__*/React.createElement("label", {
    style: {
      ...wrap,
      ...style
    }
  }, label && /*#__PURE__*/React.createElement("span", {
    style: lab
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      height: h,
      padding: '0 16px',
      borderRadius: 'var(--radius-pill)',
      background: 'var(--surface-input)',
      border: '1px solid ' + (error ? 'var(--danger)' : f ? 'var(--border-focus)' : 'var(--border-glass)'),
      boxShadow: f ? 'var(--ring-focus)' : 'none',
      opacity: disabled ? .45 : 1,
      transition: 'border-color var(--dur-base),box-shadow var(--dur-base)'
    }
  }, icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 18,
    color: "var(--text-muted)"
  }), /*#__PURE__*/React.createElement("input", {
    type: type,
    placeholder: placeholder,
    value: value,
    defaultValue: defaultValue,
    disabled: disabled,
    onChange: onChange,
    onFocus: () => setF(true),
    onBlur: () => setF(false),
    style: {
      flex: 1,
      minWidth: 0,
      background: 'transparent',
      border: 0,
      outline: 0,
      color: 'var(--text-primary)',
      font: 'var(--type-body)',
      letterSpacing: '-0.01em'
    }
  }), suffix && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-small)',
      color: 'var(--text-muted)'
    }
  }, suffix)), (hint || error) && /*#__PURE__*/React.createElement("span", {
    style: hintS(error)
  }, error || hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
const wrap = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8
};
const lab = {
  font: 'var(--type-small)',
  color: 'var(--text-secondary)'
};
const hintS = e => ({
  font: 'var(--type-micro)',
  color: e ? 'var(--danger)' : 'var(--text-muted)'
});
function Select({
  label,
  options = [],
  value,
  defaultValue,
  onChange,
  placeholder,
  hint,
  disabled = false,
  style
}) {
  const [f, setF] = React.useState(false);
  return /*#__PURE__*/React.createElement("label", {
    style: {
      ...wrap,
      ...style
    }
  }, label && /*#__PURE__*/React.createElement("span", {
    style: lab
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      height: 46,
      borderRadius: 'var(--radius-pill)',
      background: 'var(--surface-input)',
      border: '1px solid ' + (f ? 'var(--border-focus)' : 'var(--border-glass)'),
      boxShadow: f ? 'var(--ring-focus)' : 'none',
      opacity: disabled ? .45 : 1
    }
  }, /*#__PURE__*/React.createElement("select", {
    value: value,
    defaultValue: defaultValue,
    onChange: onChange,
    disabled: disabled,
    onFocus: () => setF(true),
    onBlur: () => setF(false),
    style: {
      appearance: 'none',
      WebkitAppearance: 'none',
      width: '100%',
      height: '100%',
      padding: '0 44px 0 16px',
      background: 'transparent',
      border: 0,
      outline: 0,
      color: 'var(--text-primary)',
      font: 'var(--type-body)',
      cursor: 'pointer'
    }
  }, placeholder && /*#__PURE__*/React.createElement("option", {
    value: "",
    disabled: true
  }, placeholder), options.map(o => {
    const v = typeof o === 'string' ? o : o.value;
    const l = typeof o === 'string' ? o : o.label;
    return /*#__PURE__*/React.createElement("option", {
      key: v,
      value: v,
      style: {
        background: '#0a1220'
      }
    }, l);
  })), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-down",
    size: 18,
    color: "var(--text-muted)",
    style: {
      position: 'absolute',
      right: 16,
      pointerEvents: 'none'
    }
  })), hint && /*#__PURE__*/React.createElement("span", {
    style: hintS()
  }, hint));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// components/navigation/NavBar.jsx
try { (() => {
function NavBar({
  brand = 'Lunetra',
  links = [],
  active,
  onNavigate,
  right,
  style
}) {
  return /*#__PURE__*/React.createElement("nav", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 24,
      height: 64,
      ...style
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    onClick: e => {
      e.preventDefault();
      onNavigate && onNavigate('home');
    },
    style: {
      font: '400 17px/1 var(--font-sans)',
      letterSpacing: '-0.02em',
      color: 'var(--white)'
    }
  }, brand), links.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 28
    }
  }, links.map(l => /*#__PURE__*/React.createElement("a", {
    key: l,
    href: "#",
    onClick: e => {
      e.preventDefault();
      onNavigate && onNavigate(l);
    },
    style: {
      font: '400 13px/1 var(--font-sans)',
      color: l === active ? 'var(--white)' : 'var(--text-secondary)'
    }
  }, l))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, right));
}
Object.assign(__ds_scope, { NavBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/NavBar.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Tabs.jsx
try { (() => {
function Tabs({
  items = [],
  value,
  defaultValue,
  onChange,
  style
}) {
  const [i, setI] = React.useState(defaultValue ?? (items[0] && (items[0].value ?? items[0])));
  const cur = value ?? i;
  return /*#__PURE__*/React.createElement("div", {
    role: "tablist",
    style: {
      display: 'inline-flex',
      gap: 4,
      padding: 4,
      borderRadius: 'var(--radius-pill)',
      background: 'var(--white-a06)',
      border: '1px solid var(--border-hairline)',
      ...style
    }
  }, items.map(it => {
    const v = it.value ?? it;
    const l = it.label ?? it;
    const on = v === cur;
    return /*#__PURE__*/React.createElement("button", {
      key: v,
      role: "tab",
      "aria-selected": on,
      onClick: () => {
        setI(v);
        onChange && onChange(v);
      },
      style: {
        height: 36,
        padding: '0 18px',
        borderRadius: 'var(--radius-pill)',
        border: 0,
        cursor: 'pointer',
        font: '400 13px/1 var(--font-sans)',
        background: on ? 'var(--white)' : 'transparent',
        color: on ? 'var(--ink-900)' : 'var(--text-secondary)',
        transition: 'background var(--dur-base) var(--ease-out),color var(--dur-base)'
      }
    }, l);
  }));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Tabs.jsx", error: String((e && e.message) || e) }); }

// slides/slides.jsx
try { (() => {
const _ds = n => p => React.createElement(window.LunetraDesignSystem_3740e0[n], p);
const Button = _ds('Button'),
  Badge = _ds('Badge'),
  MetricCard = _ds('MetricCard'),
  Callout = _ds('Callout'),
  Stat = _ds('Stat');
const IMG = n => `../assets/imagery/${n}.png`;
function SlideFrame({
  children,
  bg = 'var(--bg-deep)',
  label
}) {
  return /*#__PURE__*/React.createElement("div", {
    "data-screen-label": label,
    style: {
      position: 'relative',
      width: 1280,
      height: 720,
      overflow: 'hidden',
      background: bg,
      color: 'var(--text-primary)',
      fontFamily: 'var(--font-sans)'
    }
  }, children);
}
function Header({
  right = 'Presentation'
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 64,
      right: 64,
      top: 40,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 20px/1 var(--font-sans)',
      letterSpacing: '-0.02em'
    }
  }, "Lunetra"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 16px/1 var(--font-sans)'
    }
  }, right));
}
const hl = s => ({
  position: 'absolute',
  background: 'var(--grid-line)',
  ...s
});
function Spark({
  x,
  y
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: x - 6,
      top: y - 6,
      width: 13,
      height: 13,
      background: '#fff',
      clipPath: 'polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%)'
    }
  });
}
function Stars({
  n = 60,
  seed = 7
}) {
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return /*#__PURE__*/React.createElement(React.Fragment, null, Array.from({
    length: n
  }, (_, i) => {
    const z = r() * 2 + 1;
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      style: {
        position: 'absolute',
        left: r() * 1280,
        top: r() * 720,
        width: z,
        height: z,
        borderRadius: '50%',
        background: '#fff',
        opacity: r() * .6 + .2
      }
    });
  }));
}
function TitleSlide({
  title = 'Wallet Tech',
  body = 'Smart finance solutions built to simplify digital payments and manage assets efficiently.',
  cta = 'Start'
}) {
  return /*#__PURE__*/React.createElement(SlideFrame, {
    label: "Title"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      background: 'var(--glow-radial)'
    }
  }), /*#__PURE__*/React.createElement(Header, null), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 70,
      textAlign: 'center',
      font: '300 168px/1 var(--font-sans)',
      letterSpacing: '-0.05em',
      background: 'linear-gradient(180deg,#2f78c4 0%,#123663 90%)',
      WebkitBackgroundClip: 'text',
      color: 'transparent'
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 360,
      top: 150,
      width: 560,
      height: 370,
      background: `url(${IMG('hero-cards')}) center/cover`,
      WebkitMaskImage: 'radial-gradient(70% 70% at 50% 50%,#000 55%,transparent 100%)',
      maskImage: 'radial-gradient(70% 70% at 50% 50%,#000 55%,transparent 100%)'
    }
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      position: 'absolute',
      left: 72,
      top: 440,
      width: 300,
      margin: 0,
      font: '400 17px/1.5 var(--font-sans)',
      color: 'var(--text-secondary)'
    }
  }, body), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 72,
      top: 560
    }
  }, /*#__PURE__*/React.createElement(Button, {
    size: "lg",
    arrow: true
  }, cta)), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 950,
      top: 300,
      display: 'flex',
      flexDirection: 'column',
      gap: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 1,
      height: 44,
      background: 'var(--white-a64)',
      marginLeft: 5
    }
  }), /*#__PURE__*/React.createElement(Stat, {
    value: "+15K",
    unit: "Users"
  })), /*#__PURE__*/React.createElement(Callout, {
    label: "Secure system",
    length: 0,
    direction: "up"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      right: 72,
      bottom: 0,
      width: 240,
      height: 220,
      borderRadius: '6px 6px 0 0',
      border: '1px solid var(--border-hairline)',
      borderBottom: 0,
      background: `url(${IMG('portrait-glow')}) center/cover`
    }
  }));
}
function ProductSlide() {
  return /*#__PURE__*/React.createElement(SlideFrame, {
    label: "Product"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      background: 'radial-gradient(50% 55% at 50% 85%,rgba(47,120,196,.35),transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      left: 360,
      right: 360,
      top: 110,
      height: 1
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      left: 420,
      top: 70,
      bottom: 260,
      width: 1
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      right: 420,
      top: 70,
      bottom: 260,
      width: 1
    })
  }), /*#__PURE__*/React.createElement(Header, null), /*#__PURE__*/React.createElement("h2", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 160,
      margin: 0,
      textAlign: 'center',
      font: '300 52px/1.12 var(--font-sans)',
      letterSpacing: '-0.03em'
    }
  }, "Modern ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 400
    }
  }, "wallet"), " solution", /*#__PURE__*/React.createElement("br", null), "for seamless and", /*#__PURE__*/React.createElement("br", null), "secure transactions"), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 360,
      bottom: 0,
      width: 560,
      height: 390,
      background: `url(${IMG('wallet')}) center bottom/cover`,
      WebkitMaskImage: 'radial-gradient(75% 80% at 50% 60%,#000 55%,transparent 100%)',
      maskImage: 'radial-gradient(75% 80% at 50% 60%,#000 55%,transparent 100%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 64,
      top: 250,
      width: 170,
      height: 170,
      borderRadius: 6,
      border: '1px solid var(--border-hairline)',
      background: `url(${IMG('petal-tile')}) center/cover`
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 64,
      top: 460,
      width: 240
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 22px/1.25 var(--font-sans)'
    }
  }, "Smart wallet"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 16px/1.5 var(--font-sans)',
      color: 'var(--text-secondary)',
      marginTop: 10
    }
  }, "Smart finance tools for daily transactions.")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 1010,
      top: 220
    }
  }, /*#__PURE__*/React.createElement(Callout, {
    text: "Secure and efficient digital payment system.",
    length: 70
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 900,
      top: 470
    }
  }, /*#__PURE__*/React.createElement(Button, {
    dot: true
  }, "Explore now")));
}
function StatementSlide() {
  return /*#__PURE__*/React.createElement(SlideFrame, {
    label: "Statement",
    bg: "var(--bg-statement)"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 190,
      top: 150,
      width: 300,
      height: 300,
      borderRadius: '50%',
      border: '1px solid rgba(255,255,255,.18)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      left: 0,
      right: 0,
      top: 520,
      height: 1,
      background: 'rgba(255,255,255,.12)'
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      left: 880,
      top: 0,
      bottom: 0,
      width: 1,
      background: 'rgba(255,255,255,.12)'
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 300,
      bottom: 0,
      width: 360,
      height: 560,
      background: `url(${IMG('portrait-profile')}) center top/cover`,
      WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)',
      maskImage: 'linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)'
    }
  }), /*#__PURE__*/React.createElement("h1", {
    style: {
      position: 'absolute',
      left: 230,
      top: 70,
      margin: 0,
      font: '300 112px/0.98 var(--font-sans)',
      letterSpacing: '-0.045em',
      color: 'rgba(255,255,255,.9)'
    }
  }, "Smart Finance", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      paddingLeft: 330
    }
  }, "for Modern"), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      paddingLeft: 330
    }
  }, "Users")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 64,
      top: 230
    }
  }, /*#__PURE__*/React.createElement(MetricCard, {
    title: "Performance",
    value: "135K%",
    caption: "Growth Rate",
    width: 250
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      position: 'absolute',
      left: 620,
      top: 420,
      width: 300,
      margin: 0,
      font: '400 16px/1.5 var(--font-sans)',
      color: 'var(--text-secondary)'
    }
  }, "Manage your money with simple, secure, and intelligent financial solutions."), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 940,
      top: 560
    }
  }, /*#__PURE__*/React.createElement(Button, {
    arrow: true
  }, "View platform")));
}
function BigQuoteSlide() {
  return /*#__PURE__*/React.createElement(SlideFrame, {
    label: "Big quote"
  }, /*#__PURE__*/React.createElement(Stars, null), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      background: 'radial-gradient(60% 40% at 50% 110%,rgba(47,120,196,.45),transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      left: 260,
      right: 260,
      top: 180,
      height: 1,
      background: 'rgba(255,255,255,.2)'
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      left: 260,
      right: 260,
      top: 420,
      height: 1,
      background: 'rgba(255,255,255,.2)'
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      left: 300,
      top: 140,
      height: 320,
      width: 1
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: hl({
      right: 300,
      top: 140,
      height: 320,
      width: 1,
      background: 'rgba(255,255,255,.2)'
    })
  }), /*#__PURE__*/React.createElement(Spark, {
    x: 980,
    y: 180
  }), /*#__PURE__*/React.createElement(Spark, {
    x: 980,
    y: 420
  }), /*#__PURE__*/React.createElement("h2", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 230,
      margin: 0,
      textAlign: 'center',
      font: '400 56px/1.15 var(--font-sans)',
      letterSpacing: '-0.03em'
    }
  }, "Secure ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-muted)'
    }
  }, "digital payments"), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-muted)'
    }
  }, "made simple for"), " modern."), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 870,
      top: 150
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    size: "lg"
  }, "Secure system")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 100,
      top: 395
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    size: "lg"
  }, "Key features")), /*#__PURE__*/React.createElement("p", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 560,
      margin: 0,
      textAlign: 'center',
      font: '400 22px/1.45 var(--font-sans)'
    }
  }, "Built for fast transactions and reliable", /*#__PURE__*/React.createElement("br", null), "financial management."));
}
Object.assign(window, {
  TitleSlide,
  ProductSlide,
  StatementSlide,
  BigQuoteSlide,
  SlideFrame
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "slides/slides.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/Sections.jsx
try { (() => {
const _k = n => p => React.createElement(window.LunetraDesignSystem_3740e0[n], p);
const KButton = _k('Button'),
  KBadge = _k('Badge'),
  KMetricCard = _k('MetricCard'),
  KCallout = _k('Callout'),
  KStat = _k('Stat'),
  KNavBar = _k('NavBar');
const kImg = n => `../../assets/imagery/${n}.png`;
const kLine = s => ({
  position: 'absolute',
  background: 'var(--grid-line)',
  ...s
});
const kMask = m => ({
  WebkitMaskImage: m,
  maskImage: m
});
function Canvas({
  h,
  bg = 'var(--bg-deep)',
  id,
  children
}) {
  return /*#__PURE__*/React.createElement("section", {
    id: id,
    "data-screen-label": id,
    style: {
      position: 'relative',
      height: h,
      background: bg,
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: '50%',
      top: 0,
      width: 1280,
      height: h,
      marginLeft: -640
    }
  }, children));
}
function HeroSection({
  onStart,
  onNav
}) {
  return /*#__PURE__*/React.createElement(Canvas, {
    id: "hero",
    h: 760
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: '-100px -400px',
      background: 'var(--glow-radial)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 64,
      right: 64,
      top: 16,
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement(KNavBar, {
    links: ['Product', 'Platform', 'Security'],
    onNavigate: onNav,
    right: /*#__PURE__*/React.createElement(KButton, {
      size: "sm",
      variant: "ghost",
      onClick: onStart
    }, "Sign in")
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 96,
      textAlign: 'center',
      font: '300 176px/1 var(--font-sans)',
      letterSpacing: '-0.05em',
      background: 'linear-gradient(180deg,#2f78c4 0%,#123663 90%)',
      WebkitBackgroundClip: 'text',
      color: 'transparent'
    }
  }, "Wallet Tech"), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 350,
      top: 170,
      width: 580,
      height: 400,
      background: `url(${kImg('hero-cards')}) center/cover`,
      ...kMask('radial-gradient(70% 70% at 50% 50%,#000 55%,transparent 100%)')
    }
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      position: 'absolute',
      left: 72,
      top: 470,
      width: 300,
      margin: 0,
      font: 'var(--type-body-lg)',
      color: 'var(--text-secondary)'
    }
  }, "Smart finance solutions built to simplify digital payments and manage assets efficiently."), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 72,
      top: 590
    }
  }, /*#__PURE__*/React.createElement(KButton, {
    size: "lg",
    arrow: true,
    onClick: onStart
  }, "Start")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 950,
      top: 320,
      display: 'flex',
      flexDirection: 'column',
      gap: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 1,
      height: 44,
      background: 'var(--white-a64)',
      marginLeft: 5
    }
  }), /*#__PURE__*/React.createElement(KStat, {
    value: "+15K",
    unit: "Users"
  })), /*#__PURE__*/React.createElement(KCallout, {
    label: "Secure system",
    length: 0,
    direction: "up"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      right: 72,
      bottom: 0,
      width: 240,
      height: 230,
      borderRadius: '6px 6px 0 0',
      border: '1px solid var(--border-hairline)',
      borderBottom: 0,
      background: `url(${kImg('portrait-glow')}) center/cover`
    }
  }));
}
function ProductSection({
  onExplore
}) {
  return /*#__PURE__*/React.createElement(Canvas, {
    id: "Product",
    h: 760
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: '0 -400px',
      background: 'radial-gradient(40% 55% at 50% 85%,rgba(47,120,196,.35),transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      left: 360,
      right: 360,
      top: 90,
      height: 1
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      left: 420,
      top: 50,
      bottom: 280,
      width: 1
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      right: 420,
      top: 50,
      bottom: 280,
      width: 1
    })
  }), /*#__PURE__*/React.createElement("h2", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 140,
      margin: 0,
      textAlign: 'center',
      font: '300 54px/1.12 var(--font-sans)',
      letterSpacing: '-0.03em'
    }
  }, "Modern ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 400
    }
  }, "wallet"), " solution", /*#__PURE__*/React.createElement("br", null), "for seamless and", /*#__PURE__*/React.createElement("br", null), "secure transactions"), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 350,
      bottom: 0,
      width: 580,
      height: 400,
      background: `url(${kImg('wallet')}) center bottom/cover`,
      ...kMask('radial-gradient(75% 80% at 50% 60%,#000 55%,transparent 100%)')
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 64,
      top: 250,
      width: 170,
      height: 170,
      borderRadius: 6,
      border: '1px solid var(--border-hairline)',
      background: `url(${kImg('petal-tile')}) center/cover`
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 64,
      top: 460,
      width: 240
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-h4)',
      fontSize: 22
    }
  }, "Smart wallet"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-body)',
      color: 'var(--text-secondary)',
      marginTop: 8
    }
  }, "Smart finance tools for daily transactions.")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 1010,
      top: 220
    }
  }, /*#__PURE__*/React.createElement(KCallout, {
    text: "Secure and efficient digital payment system.",
    length: 70
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 900,
      top: 470
    }
  }, /*#__PURE__*/React.createElement(KButton, {
    dot: true,
    onClick: onExplore
  }, "Explore now")));
}
function StatementSection({
  onPlatform
}) {
  const [series, setSeries] = React.useState(0);
  const data = [[2, 3, 2.4, 1.8, 3.6, 5.2, 4.4, 2.8, 3.4], [1, 1.6, 2.2, 2, 3.1, 3.4, 4.6, 5.1, 5.6]][series];
  return /*#__PURE__*/React.createElement(Canvas, {
    id: "Platform",
    h: 760,
    bg: "var(--bg-statement)"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 190,
      top: 160,
      width: 320,
      height: 320,
      borderRadius: '50%',
      border: '1px solid rgba(255,255,255,.18)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      left: -400,
      right: -400,
      top: 560,
      height: 1,
      background: 'rgba(255,255,255,.12)'
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      left: 880,
      top: 0,
      bottom: 0,
      width: 1,
      background: 'rgba(255,255,255,.12)'
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 300,
      bottom: 0,
      width: 370,
      height: 590,
      background: `url(${kImg('portrait-profile')}) center top/cover`,
      ...kMask('linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)')
    }
  }), /*#__PURE__*/React.createElement("h1", {
    style: {
      position: 'absolute',
      left: 230,
      top: 80,
      margin: 0,
      font: '300 116px/0.98 var(--font-sans)',
      letterSpacing: '-0.045em',
      color: 'rgba(255,255,255,.9)'
    }
  }, "Smart Finance", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      paddingLeft: 330
    }
  }, "for Modern"), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      paddingLeft: 330
    }
  }, "Users")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 64,
      top: 250,
      cursor: 'pointer'
    },
    onClick: () => setSeries(1 - series),
    title: "Click to switch series"
  }, /*#__PURE__*/React.createElement(KMetricCard, {
    title: "Performance",
    value: series ? '48.2%' : '135K%',
    caption: series ? 'Savings Rate' : 'Growth Rate',
    data: data,
    width: 250
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      position: 'absolute',
      left: 620,
      top: 450,
      width: 300,
      margin: 0,
      font: 'var(--type-body)',
      color: 'var(--text-secondary)'
    }
  }, "Manage your money with simple, secure, and intelligent financial solutions."), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 940,
      top: 600
    }
  }, /*#__PURE__*/React.createElement(KButton, {
    arrow: true,
    onClick: onPlatform
  }, "View platform")));
}
function Stars({
  n = 70,
  seed = 7,
  w = 1280,
  h = 700
}) {
  const pts = React.useMemo(() => {
    let s = seed;
    const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    return Array.from({
      length: n
    }, () => [r() * w, r() * h, r() * 2 + 1, r() * .6 + .2]);
  }, []);
  return /*#__PURE__*/React.createElement(React.Fragment, null, pts.map(([x, y, z, o], i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      position: 'absolute',
      left: x,
      top: y,
      width: z,
      height: z,
      borderRadius: '50%',
      background: '#fff',
      opacity: o
    }
  })));
}
function Spark({
  x,
  y
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: x - 6,
      top: y - 6,
      width: 13,
      height: 13,
      background: '#fff',
      clipPath: 'polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%)'
    }
  });
}
function SecureSection({
  onFeatures
}) {
  return /*#__PURE__*/React.createElement(Canvas, {
    id: "Security",
    h: 700
  }, /*#__PURE__*/React.createElement(Stars, null), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: '0 -400px',
      background: 'radial-gradient(40% 40% at 50% 115%,rgba(47,120,196,.5),transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      left: 260,
      right: 260,
      top: 170,
      height: 1,
      background: 'rgba(255,255,255,.2)'
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      left: 260,
      right: 260,
      top: 410,
      height: 1,
      background: 'rgba(255,255,255,.2)'
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      left: 300,
      top: 130,
      height: 320,
      width: 1
    })
  }), /*#__PURE__*/React.createElement("div", {
    style: kLine({
      right: 300,
      top: 130,
      height: 320,
      width: 1,
      background: 'rgba(255,255,255,.2)'
    })
  }), /*#__PURE__*/React.createElement(Spark, {
    x: 980,
    y: 170
  }), /*#__PURE__*/React.createElement(Spark, {
    x: 980,
    y: 410
  }), /*#__PURE__*/React.createElement("h2", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 220,
      margin: 0,
      textAlign: 'center',
      font: '400 56px/1.15 var(--font-sans)',
      letterSpacing: '-0.03em'
    }
  }, "Secure ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-muted)'
    }
  }, "digital payments"), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-muted)'
    }
  }, "made simple for"), " modern."), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 870,
      top: 140
    }
  }, /*#__PURE__*/React.createElement(KBadge, {
    size: "lg"
  }, "Secure system")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 100,
      top: 385,
      cursor: 'pointer'
    },
    onClick: onFeatures
  }, /*#__PURE__*/React.createElement(KBadge, {
    size: "lg"
  }, "Key features")), /*#__PURE__*/React.createElement("p", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 540,
      margin: 0,
      textAlign: 'center',
      font: '400 22px/1.45 var(--font-sans)'
    }
  }, "Built for fast transactions and reliable", /*#__PURE__*/React.createElement("br", null), "financial management."));
}
Object.assign(window, {
  HeroSection,
  ProductSection,
  StatementSection,
  SecureSection,
  KButton,
  KBadge
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/Sections.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/SignupDialog.jsx
try { (() => {
const _s = n => p => React.createElement(window.LunetraDesignSystem_3740e0[n], p);
const SDialog = _s('Dialog'),
  SInput = _s('Input'),
  SButton = _s('Button'),
  SCheckbox = _s('Checkbox'),
  SRadio = _s('Radio'),
  SToast = _s('Toast');
function SignupDialog({
  open,
  onClose,
  onDone
}) {
  const [email, setEmail] = React.useState('');
  const [err, setErr] = React.useState('');
  const submit = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErr('Enter a valid email');
      return;
    }
    setErr('');
    onDone(email);
    setEmail('');
  };
  return /*#__PURE__*/React.createElement(SDialog, {
    open: open,
    onClose: onClose,
    title: "Start with Lunetra",
    width: 440,
    footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SButton, {
      variant: "ghost",
      size: "sm",
      onClick: onClose
    }, "Cancel"), /*#__PURE__*/React.createElement(SButton, {
      variant: "solid",
      size: "sm",
      arrow: true,
      onClick: submit
    }, "Continue"))
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 18,
      marginTop: 6
    }
  }, /*#__PURE__*/React.createElement("span", null, "Smart finance tools for daily transactions."), /*#__PURE__*/React.createElement(SInput, {
    label: "Email",
    placeholder: "you@company.com",
    value: email,
    onChange: e => setEmail(e.target.value),
    error: err,
    icon: "user"
  }), /*#__PURE__*/React.createElement(SRadio, {
    name: "acct",
    direction: "row",
    options: ['Personal', 'Business'],
    defaultValue: "Personal"
  }), /*#__PURE__*/React.createElement(SCheckbox, {
    label: "Send me product updates",
    defaultChecked: true
  })));
}
function ToastStack({
  toast,
  onClose
}) {
  if (!toast) return null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'fixed',
      right: 24,
      bottom: 24,
      zIndex: 200
    }
  }, /*#__PURE__*/React.createElement(SToast, {
    tone: "success",
    title: toast.title,
    message: toast.message,
    onClose: onClose
  }));
}
Object.assign(window, {
  SignupDialog,
  ToastStack
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/SignupDialog.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Callout = __ds_scope.Callout;

__ds_ns.GlassCard = __ds_scope.GlassCard;

__ds_ns.MetricCard = __ds_scope.MetricCard;

__ds_ns.Stat = __ds_scope.Stat;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.Dialog = __ds_scope.Dialog;

__ds_ns.Toast = __ds_scope.Toast;

__ds_ns.Tooltip = __ds_scope.Tooltip;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Radio = __ds_scope.Radio;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Icon = __ds_scope.Icon;

__ds_ns.NavBar = __ds_scope.NavBar;

__ds_ns.Tabs = __ds_scope.Tabs;

})();
