# Architecture
```mermaid
flowchart LR
 API --> Sync --> Zustand --> UI
 Sync --> AsyncStorage
 AsyncStorage --> Zustand
 NetInfo --> Sync
```
Snapshot v1 stores breed and group dictionaries and successful sync timestamp. Full refresh commits only after 283 unique records; first load exposes partial pages in memory.
