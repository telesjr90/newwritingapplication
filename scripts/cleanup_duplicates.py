#!/usr/bin/env python3
import os
import shutil
import hashlib
from pathlib import Path
from typing import Dict, List, Set, Tuple
from collections import defaultdict
import json
import re

class DuplicateCleanup:
    def __init__(self, analysis_file: str):
        self.analysis_file = analysis_file
        self.duplicate_sets: List[Set[str]] = []
        self.safe_to_remove: List[str] = []
        self.needs_review: List[Tuple[str, str]] = []

    def read_duplicates_file(self) -> str:
        with open(self.analysis_file, 'r', encoding='utf-8') as f:
            return f.read()

    def parse_duplicates(self, content: str):
        """Parse the duplicates analysis file to extract duplicate sets."""
        duplicate_sets = re.findall(r'### Duplicate Set.*?\n((?:- .*?\n)+)', content, re.DOTALL)

        for duplicate_set in duplicate_sets:
            files = {line.strip('- \n') for line in duplicate_set.split('\n') if line.strip()}
            if files:
                self.duplicate_sets.append(files)

    def verify_file_contents(self, file_paths: Set[str]) -> bool:
        """Verify that files in a set have identical contents."""
        if not file_paths:
            return False

        def get_file_hash(filepath: str) -> str:
            try:
                with open(filepath, 'rb') as f:
                    return hashlib.sha256(f.read()).hexdigest()
            except (IOError, OSError):
                return ""

        hashes = {get_file_hash(f) for f in file_paths if os.path.exists(f)}
        return len(hashes) == 1 and "" not in hashes

    def analyze_cleanup_actions(self):
        """Analyze duplicate sets and determine safe cleanup actions."""
        for file_set in self.duplicate_sets:
            if not file_set:
                continue

            # Convert to list for consistent ordering
            files = sorted(file_set)

            # Skip if files don't exist or contents don't match
            if not self.verify_file_contents(file_set):
                continue

            for file_path in files:
                path = Path(file_path)

                # Safe to remove criteria
                if any([
                    "venv" in str(path) and path.name in {"WHEEL", "INSTALLER", "METADATA", "LICENSE"},
                    path.name.endswith(".pyc"),
                    "/__pycache__/" in str(path),
                    "/node_modules/" in str(path),
                    "/.git/" in str(path)
                ]):
                    self.safe_to_remove.append(file_path)
                else:
                    # Keep track of duplicates that need review
                    original = files[0]
                    if file_path != original:
                        self.needs_review.append((original, file_path))

    def generate_cleanup_plan(self) -> dict:
        """Generate a cleanup plan with safe and review-needed actions."""
        return {
            "safe_to_remove": self.safe_to_remove,
            "needs_review": self.needs_review
        }

    def execute_safe_cleanup(self, dry_run: bool = True) -> List[str]:
        """Execute the safe cleanup actions."""
        removed_files = []

        for file_path in self.safe_to_remove:
            try:
                if os.path.exists(file_path):
                    if not dry_run:
                        os.remove(file_path)
                    removed_files.append(file_path)
            except OSError as e:
                print(f"Error removing {file_path}: {e}")

        return removed_files

    def generate_report(self, cleanup_plan: dict, removed_files: List[str], dry_run: bool) -> str:
        """Generate a detailed report of the cleanup analysis and actions."""
        report = []
        report.append("# Duplicate Files Cleanup Report\n")

        # Summary
        report.append("## Summary")
        report.append(f"- Total duplicate sets analyzed: {len(self.duplicate_sets)}")
        report.append(f"- Files safe to remove: {len(self.safe_to_remove)}")
        report.append(f"- Files needing review: {len(self.needs_review)}")
        report.append("")

        # Safe removals
        report.append("## Safe to Remove")
        report.append("These files can be safely removed as they are:")
        report.append("- Package metadata files in virtual environments")
        report.append("- Compiled Python files")
        report.append("- Cache files")
        report.append("- Node modules duplicates")
        report.append("\nFiles:")
        for file in self.safe_to_remove[:10]:  # Show first 10
            report.append(f"- {file}")
        if len(self.safe_to_remove) > 10:
            report.append(f"... and {len(self.safe_to_remove) - 10} more")
        report.append("")

        # Needs review
        report.append("## Needs Review")
        report.append("These files should be manually reviewed before removal:")
        for original, duplicate in self.needs_review[:10]:  # Show first 10
            report.append(f"- Original: {original}")
            report.append(f"  Duplicate: {duplicate}\n")
        if len(self.needs_review) > 10:
            report.append(f"... and {len(self.needs_review) - 10} more pairs")
        report.append("")

        # Cleanup actions
        report.append("## Cleanup Actions")
        if dry_run:
            report.append("*This was a dry run. No files were actually removed.*")
        else:
            report.append("The following files were removed:")
            for file in removed_files:
                report.append(f"- {file}")

        return "\n".join(report)

def main():
    import argparse
    parser = argparse.ArgumentParser(description='Analyze and clean up duplicate files')
    parser.add_argument('--no-dry-run', action='store_true', help='Actually perform the cleanup instead of just reporting')
    parser.add_argument('--output', default='cleanup-plan.json', help='Output file for the cleanup plan')
    args = parser.parse_args()

    cleanup = DuplicateCleanup("analysis-output/duplicates-analysis.md")
    content = cleanup.read_duplicates_file()
    cleanup.parse_duplicates(content)
    cleanup.analyze_cleanup_actions()

    # Generate and save cleanup plan
    cleanup_plan = cleanup.generate_cleanup_plan()
    with open(args.output, 'w', encoding='utf-8') as f:
        json.dump(cleanup_plan, f, indent=2)

    # Execute cleanup and generate report
    removed_files = cleanup.execute_safe_cleanup(dry_run=not args.no_dry_run)
    report = cleanup.generate_report(cleanup_plan, removed_files, dry_run=not args.no_dry_run)

    # Save report
    report_file = "analysis-output/cleanup-report.md"
    with open(report_file, 'w', encoding='utf-8') as f:
        f.write(report)

    print(f"Cleanup analysis complete. Report written to {report_file}")
    print(f"Cleanup plan saved to {args.output}")
    if args.no_dry_run:
        print(f"Removed {len(removed_files)} files")
    else:
        print("This was a dry run. Use --no-dry-run to actually remove files")

if __name__ == "__main__":
    main()
