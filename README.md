# Photo Migration Checker

Compare two photo folders locally and flag missing media, changed files and duplicate copies after a Google Takeout migration.

[Open the free tool](https://photo-migration-checker.felinecabin32.chatgpt.site) · [Full source archive](https://photo-migration-checker.felinecabin32.chatgpt.site/source.zip)

## Usage

Compare two different folders on your computer, including their subfolders. Matching content can have a different name or location. Converted, edited or recompressed images may have no exact match. Album structure, metadata sidecars and items missing from the original export are outside this check. Keep both copies until you review the results.

- [How to check for missing photos after Google Takeout](https://photo-migration-checker.felinecabin32.chatgpt.site/google-takeout-missing-photos)
- [Compare an iCloud export with your photo backup](https://photo-migration-checker.felinecabin32.chatgpt.site/compare-icloud-export)

## Local use

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open http://127.0.0.1:8000/. Try the built-in example first. This standalone version disables analytics. The complete hosted source including optional aggregate counters is linked above. No API key or account is needed.

