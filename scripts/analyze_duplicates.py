#!/usr/bin/env python3
import re
from collections import defaultdict
from pathlib import Path
from typing import Dict, List, Set, Tuple

class DuplicateAnalyzer:
    def __init__(self, input_file: str):
        self.input_file = input_file
        self.duplicate_sets: List[Set[str]] = []
        self.common_patterns: Dict[str, List[str]] = defaultdict(list)

    def read_file(self) -> str:
        with open(self.input_file, 'r', encoding='utf-8') as f:
            return f.read()

    def parse_duplicates(self, content: str):
        # Extract duplicate sets using regex
        duplicate_sets = re.findall(r'### Duplicate Set.*?\n((?:- .*?\n)+)', content, re.DOTALL)

        for duplicate_set in duplicate_sets:
            files = {line.strip('- \n') for line in duplicate_set.split('\n') if line.strip()}
            if files:
                self.duplicate_sets.append(files)

    def analyze_common_directories(self) -> Dict[str, int]:
        """Analyze which directories have the most duplicates."""
        dir_count = defaultdict(int)
        for duplicate_set in self.duplicate_sets:
            for file_path in duplicate_set:
                directory = str(Path(file_path).parent)
                dir_count[directory] += 1
        return dict(sorted(dir_count.items(), key=lambda x: x[1], reverse=True))

    def analyze_duplicate_patterns(self):
        """Analyze common patterns in duplicate files."""
        for duplicate_set in self.duplicate_sets:
            # Group by filename
            filename = Path(next(iter(duplicate_set))).name
            self.common_patterns[filename].extend(duplicate_set)

    def generate_report(self) -> str:
        report = []
        report.append("# Duplicate Files Analysis Report\n")

        # Basic statistics
        total_sets = len(self.duplicate_sets)
        total_files = sum(len(s) for s in self.duplicate_sets)
        report.append(f"## Summary Statistics")
        report.append(f"- Total duplicate sets: {total_sets}")
        report.append(f"- Total duplicate files: {total_files}")
        report.append(f"- Average files per set: {total_files/total_sets:.2f}\n")

        # Directory analysis
        report.append("## Directories with Most Duplicates")
        dir_counts = self.analyze_common_directories()
        for dir_path, count in list(dir_counts.items())[:10]:
            report.append(f"- {dir_path}: {count} duplicates")
        report.append("")

        # Common patterns
        report.append("## Most Common Duplicate Patterns")
        pattern_counts = {k: len(v) for k, v in self.common_patterns.items()}
        sorted_patterns = sorted(pattern_counts.items(), key=lambda x: x[1], reverse=True)
        for filename, count in sorted_patterns[:10]:
            report.append(f"- {filename}: {count} occurrences")

        return "\n".join(report)

    def run_analysis(self):
        content = self.read_file()
        self.parse_duplicates(content)
        self.analyze_duplicate_patterns()
        return self.generate_report()

def main():
    analyzer = DuplicateAnalyzer("analysis-output/duplicates-analysis.md")
    report = analyzer.run_analysis()

    # Write the report
    output_file = "analysis-output/duplicate-analysis-report.md"
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(report)
    print(f"Analysis complete. Report written to {output_file}")

if __name__ == "__main__":
    main()
