import os
import argparse
from typing import Dict, List, Optional, Set
from dataclasses import dataclass
import re  # Add back regex for TypeScript/JSX parsing

@dataclass
class ComponentInfo:
    name: str
    purpose: str
    props: List[str]
    hooks: Dict[str, List[str]]
    state: List[str]
    dependencies: List[str]
    relationships: List[str]
    jsx_elements: List[str]
    context_usage: List[str]

def parse_typescript_file(content: str) -> Dict[str, any]:
    """Parse TypeScript/JSX files using regex instead of AST"""
    info = {
        'imports': [],
        'component_name': '',
        'props': [],
        'hooks': {},
        'jsx_elements': [],
        'context_usage': []
    }

    # Extract imports
    import_pattern = r'import\s+{([^}]+)}\s+from\s+[\'"]([^\'"]+)[\'"]'
    for match in re.finditer(import_pattern, content):
        imports = [imp.strip() for imp in match.group(1).split(',')]
        info['imports'].extend(imports)

    # Extract component name
    component_pattern = r'(?:export\s+)?(?:function|const)\s+(\w+)'
    if comp_match := re.search(component_pattern, content):
        info['component_name'] = comp_match.group(1)

    # Extract props interface
    props_pattern = r'interface\s+\w+Props\s*{([^}]+)}'
    if props_match := re.search(props_pattern, content):
        info['props'] = [p.strip() for p in props_match.group(1).split('\n') if p.strip()]

    # Extract hooks
    hook_pattern = r'use\w+\('
    info['hooks'] = list(set(re.findall(hook_pattern, content)))

    # Extract JSX elements
    jsx_pattern = r'<(\w+)[^>]*>'
    info['jsx_elements'] = list(set(re.findall(jsx_pattern, content)))

    return info

def analyze_relationships(directory: str, component_name: str) -> List[str]:
    """Analyze component relationships"""
    relationships = []
    for filename in os.listdir(directory):
        if not filename.endswith(('.tsx', '.ts')):
            continue

        with open(os.path.join(directory, filename), 'r', encoding='utf-8') as f:
            content = f.read()
            if f'import {{{component_name}}}' in content or f'<{component_name}' in content:
                relationships.append(f"Used by {os.path.splitext(filename)[0]}")

    return relationships

def extract_component_info(content: str, filename: str) -> ComponentInfo:
    """Extract component information from file content"""
    parsed = parse_typescript_file(content)

    return ComponentInfo(
        name=parsed['component_name'] or os.path.splitext(filename)[0],
        purpose=extract_purpose(content),
        props=parsed['props'],
        hooks={'react': parsed['hooks']},
        state=[h for h in parsed['hooks'] if h.startswith('useState')],
        dependencies=parsed['imports'],
        relationships=[],  # Will be filled later
        jsx_elements=parsed['jsx_elements'],
        context_usage=[h for h in parsed['hooks'] if h.startswith('useContext')]
    )

def extract_purpose(content: str) -> str:
    """Extract component purpose from JSDoc comments"""
    jsdoc_pattern = r'/\*\*\s*(.*?)\s*\*/'
    if match := re.search(jsdoc_pattern, content, re.DOTALL):
        return ' '.join(line.strip('* ') for line in match.group(1).splitlines())
    return ""

def generate_report(components: List[ComponentInfo]) -> str:
    """Generate markdown report from component analysis"""
    markdown = "# React Component Analysis\n\n"

    for comp in components:
        markdown += f"## {comp.name}\n\n"

        if comp.purpose:
            markdown += f"### Purpose\n{comp.purpose}\n\n"

        if comp.props:
            markdown += "### Props\n"
            markdown += "\n".join([f"- {prop}" for prop in comp.props]) + "\n\n"

        if comp.hooks:
            markdown += "### Hooks Usage\n"
            for hook_type, hooks in comp.hooks.items():
                if hooks:
                    markdown += f"#### {hook_type.title()} Hooks\n"
                    markdown += "\n".join([f"- {hook}" for hook in hooks]) + "\n\n"

        if comp.jsx_elements:
            markdown += "### JSX Elements\n"
            markdown += "\n".join([f"- {elem}" for elem in comp.jsx_elements]) + "\n\n"

        if comp.relationships:
            markdown += "### Component Relationships\n"
            markdown += "\n".join([f"- {rel}" for rel in comp.relationships]) + "\n\n"

        markdown += "---\n\n"

    return markdown

def analyze_components(directory: str) -> List[ComponentInfo]:
    """Main analysis workflow"""
    components = []

    for filename in os.listdir(directory):
        if not filename.endswith(('.tsx', '.ts')):
            continue

        try:
            with open(os.path.join(directory, filename), 'r', encoding='utf-8') as f:
                content = f.read()
                component = extract_component_info(content, filename)
                if component:
                    component.relationships = analyze_relationships(directory, component.name)
                    components.append(component)
        except Exception as e:
            print(f"Skipping {filename}: {str(e)}")

    return components

if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description='Analyze React components in E:\\project - Copy\\src\\features\\analysis\\components'
    )
    parser.add_argument(
        'path',
        help='Path to components directory'
    )
    parser.add_argument(
        '-o', '--output',
        default='component_analysis.md',
        help='Output file name (default: component_analysis.md)'
    )

    args = parser.parse_args()

    # Validate path
    if not os.path.exists(args.path):
        print(f"Error: Path does not exist: {args.path}")
        exit(1)

    components = analyze_components(args.path)

    with open(args.output, 'w', encoding='utf-8') as f:
        f.write(generate_report(components))

    print(f"Analysis complete. Report saved to {args.output}")

