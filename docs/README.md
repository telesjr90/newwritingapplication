# Project Documentation

## Directory Structure

```
/docs
├── api/                    # API Documentation
│   ├── endpoints/         # API endpoint documentation
│   └── schemas/          # Data schemas and types
├── architecture/          # Architecture Documentation
│   ├── diagrams/         # Architecture diagrams
│   └── decisions/        # Architecture Decision Records (ADRs)
├── guides/               # User and Developer Guides
│   ├── development/     # Development guides
│   ├── deployment/      # Deployment guides
│   └── troubleshooting/ # Troubleshooting guides
├── implementation/       # Implementation Details
│   ├── features/        # Feature documentation
│   └── components/      # Component documentation
└── security/            # Security Documentation
    ├── audits/          # Security audit reports
    └── checklists/      # Security checklists
```

## Documentation Standards

### File Format

- Use Markdown (.md) for all documentation
- Include a table of contents for files longer than 100 lines
- Use relative links for cross-referencing

### Naming Conventions

- Use kebab-case for file names
- Prefix date-specific files with ISO date (YYYY-MM-DD)
- Use descriptive, action-oriented names

### Content Guidelines

- Keep documentation up-to-date with code changes
- Include examples where appropriate
- Maintain a clear separation of concerns
- Link to relevant external resources

## Contributing

Please follow these guidelines when adding or updating documentation:

1. Place documentation in the appropriate directory
2. Update the relevant README.md files
3. Maintain the established format and structure
4. Include necessary metadata (date, author, version)
5. Cross-reference related documentation
