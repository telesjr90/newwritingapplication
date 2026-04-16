#!/usr/bin/env python3
import os
import shutil
from pathlib import Path
from typing import Dict, List, Set, Tuple
import re
import json
import sys

class TestConsolidator:
    def __init__(self, src_root: str = "src"):
        self.src_root = Path(src_root).resolve()
        self.target_test_dir = self.src_root / "__tests__"
        self.test_dirs = {
            "unit": self.target_test_dir / "unit",
            "integration": self.target_test_dir / "integration",
            "e2e": self.target_test_dir / "e2e",
            "utils": self.target_test_dir / "utils",
            "fixtures": self.target_test_dir / "fixtures"
        }
        self.moved_files: List[Dict[str, str]] = []
        self.skipped_files: List[Dict[str, str]] = []

    def create_test_structure(self):
        """Create the target test directory structure."""
        try:
            # First ensure the parent __tests__ directory exists
            self.target_test_dir.mkdir(parents=True, exist_ok=True)

            # Then create each subdirectory
            for dir_path in self.test_dirs.values():
                try:
                    dir_path.mkdir(parents=True, exist_ok=True)
                except Exception as e:
                    print(f"Warning: Could not create directory {dir_path}: {e}", file=sys.stderr)
        except Exception as e:
            print(f"Error: Failed to create test directory structure: {e}", file=sys.stderr)
            raise

    def is_test_file(self, file_path: str) -> bool:
        """Check if a file is a test file based on naming conventions."""
        test_patterns = [
            r'\.test\.[jt]sx?$',
            r'\.spec\.[jt]sx?$',
            r'Test\.[jt]sx?$',
            r'_test\.[jt]sx?$'
        ]
        return any(re.search(pattern, file_path) for pattern in test_patterns)

    def categorize_test_file(self, file_path: str) -> str:
        """Categorize a test file into unit, integration, e2e, utils, or fixtures."""
        file_path_lower = str(file_path).lower().replace('\\', '/')

        # Fixtures detection
        if any(x.replace('\\', '/') in file_path_lower for x in ['/fixtures/', '/test-data/', '/testdata/']):
            return 'fixtures'

        # E2E detection
        if any(x.replace('\\', '/') in file_path_lower for x in ['/e2e/', '/cypress/', '/playwright/']):
            return 'e2e'

        # Integration detection
        if '/integration/' in file_path_lower:
            return 'integration'

        # Utils detection
        if any(x.replace('\\', '/') in file_path_lower for x in ['/utils/', '/helpers/', '/test-utils/']):
            return 'utils'

        # Default to unit tests
        return 'unit'

    def find_test_files(self) -> List[Path]:
        """Find all test files in the project."""
        test_files = []
        try:
            for root, _, files in os.walk('.'):
                if any(x in root for x in ['node_modules', '.git', '__pycache__', 'tests_backup', '__tests__backup']):
                    continue

                for file in files:
                    try:
                        file_path = Path(root) / file
                        if self.is_test_file(str(file_path)):
                            test_files.append(file_path)
                    except Exception as e:
                        print(f"Warning: Error processing file {file}: {e}", file=sys.stderr)
        except Exception as e:
            print(f"Error: Failed to walk directory structure: {e}", file=sys.stderr)
            raise

        return test_files

    def get_target_path(self, source_path: Path, category: str) -> Path:
        """Determine the target path for a test file."""
        try:
            # Keep the relative path structure within each category
            relative_path = source_path.resolve().relative_to(Path.cwd().resolve())
            # Remove any existing test directory prefixes
            cleaned_parts = [p for p in relative_path.parts if p.lower() not in
                           {'__tests__', 'tests', 'test', 'e2e', 'integration', 'unit', 'fixtures', 'utils'}]

            # Ensure we have at least the filename
            if not cleaned_parts:
                cleaned_parts = [source_path.name]

            return self.test_dirs[category] / Path(*cleaned_parts)
        except Exception as e:
            print(f"Error: Failed to determine target path for {source_path}: {e}", file=sys.stderr)
            raise

    def move_test_file(self, source_path: Path, dry_run: bool = True) -> bool:
        """Move a test file to its appropriate location."""
        try:
            category = self.categorize_test_file(str(source_path))
            target_path = self.get_target_path(source_path, category)

            # Skip if source doesn't exist
            if not source_path.exists():
                self.skipped_files.append({
                    "source": str(source_path),
                    "reason": "Source file does not exist"
                })
                return False

            # Create target directory if it doesn't exist
            if not dry_run:
                target_path.parent.mkdir(parents=True, exist_ok=True)

            # Check if target file already exists
            if target_path.exists():
                self.skipped_files.append({
                    "source": str(source_path),
                    "target": str(target_path),
                    "reason": "Target file already exists"
                })
                return False

            if not dry_run:
                # Ensure target directory exists
                target_path.parent.mkdir(parents=True, exist_ok=True)
                # Copy first, then delete source to avoid data loss
                shutil.copy2(str(source_path), str(target_path))
                source_path.unlink()

            self.moved_files.append({
                "source": str(source_path),
                "target": str(target_path),
                "category": category
            })
            return True

        except Exception as e:
            self.skipped_files.append({
                "source": str(source_path),
                "reason": str(e)
            })
            return False

    def generate_report(self, dry_run: bool = True) -> str:
        """Generate a report of the consolidation process."""
        report = []
        report.append("# Test Files Consolidation Report\n")

        # Summary
        report.append("## Summary")
        report.append(f"- Total files processed: {len(self.moved_files) + len(self.skipped_files)}")
        report.append(f"- Files to be moved: {len(self.moved_files)}")
        report.append(f"- Files skipped: {len(self.skipped_files)}\n")

        # Moved files by category
        report.append("## Files to be Moved")
        by_category = {}
        for file in self.moved_files:
            category = file["category"]
            by_category.setdefault(category, []).append(file)

        for category, files in sorted(by_category.items()):
            report.append(f"\n### {category.title()} Tests")
            for file in sorted(files, key=lambda x: x['source']):
                report.append(f"- {file['source']} → {file['target']}")

        # Skipped files
        if self.skipped_files:
            report.append("\n## Skipped Files")
            for file in sorted(self.skipped_files, key=lambda x: x['source']):
                report.append(f"- {file['source']}: {file.get('reason', 'Unknown reason')}")

        # Mode
        report.append(f"\n## Mode")
        report.append("*This was a dry run. No files were actually moved.*" if dry_run else
                     "*Files were moved to their new locations.*")

        return "\n".join(report)

    def run_consolidation(self, dry_run: bool = True) -> str:
        """Run the consolidation process."""
        self.create_test_structure()
        test_files = self.find_test_files()

        for file_path in test_files:
            self.move_test_file(file_path, dry_run)

        return self.generate_report(dry_run)

def main():
    import argparse
    parser = argparse.ArgumentParser(description='Consolidate test files into the standard structure')
    parser.add_argument('--no-dry-run', action='store_true',
                       help='Actually move files instead of just reporting')
    parser.add_argument('--src', default='src',
                       help='Source directory (default: src)')
    args = parser.parse_args()

    try:
        consolidator = TestConsolidator(args.src)
        report = consolidator.run_consolidation(dry_run=not args.no_dry_run)

        # Save the report
        report_file = "analysis-output/test-consolidation-report.md"
        os.makedirs("analysis-output", exist_ok=True)
        with open(report_file, 'w', encoding='utf-8') as f:
            f.write(report)

        # Save the detailed plan as JSON
        plan = {
            "moved_files": consolidator.moved_files,
            "skipped_files": consolidator.skipped_files
        }
        with open('test-consolidation-plan.json', 'w', encoding='utf-8') as f:
            json.dump(plan, f, indent=2)

        print(f"Consolidation analysis complete. Report written to {report_file}")
        print("Plan saved to test-consolidation-plan.json")
        if args.no_dry_run:
            print(f"Moved {len(consolidator.moved_files)} files")
        else:
            print("This was a dry run. Use --no-dry-run to actually move files")

    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
