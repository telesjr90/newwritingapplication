// CSS Modules - files ending in .module.css or .module.scss
declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module '*.module.scss' {
  const classes: { readonly [key: string]: string };
  export default classes;
}

// Global stylesheets - files NOT ending in .module.css or .module.scss
declare module '*.css' {
  const content: void;
  export default content;
}

declare module '*.scss' {
  const content: void;
  export default content;
}

// Other style formats - treated as global stylesheets
declare module '*.sass' {
  const content: void;
  export default content;
}

declare module '*.less' {
  const content: void;
  export default content;
}

declare module '*.styl' {
  const content: void;
  export default content;
}
