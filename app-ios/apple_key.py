"""Print the App Store Connect key in the ASC_KEY_P8 secret as Apple's .p8 file has it, however it was pasted.

A box with only one line takes a pasted key's line ends out, and Windows adds its own. Only what's between the BEGIN and END
lines matters, so those are put back, and it doesn't matter if they were missed:

    python3 app-ios/apple_key.py > "$KEY"
"""
import os, re, textwrap

key = re.sub(r"-----[A-Z ]+-----|\\[rn]|\s", "", os.environ["ASC_KEY_P8"])
print("-----BEGIN PRIVATE KEY-----", *textwrap.wrap(key, 64), "-----END PRIVATE KEY-----", sep="\n")
