# ShopSphere — Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Address : owns
    User ||--o| Cart : has
    User ||--o| Wishlist : has
    User ||--o{ Order : places
    User ||--o{ Review : writes
    User ||--o{ Notification : receives

    Category ||--o{ Product : categorizes
    Product ||--o{ ProductImage : has
    Product ||--o{ CartItem : referenced_in
    Product ||--o{ WishlistItem : referenced_in
    Product ||--o{ OrderItem : purchased_as
    Product ||--o{ Review : reviewed_in
    Product ||--o{ InventoryMovement : audited_by

    Cart ||--o{ CartItem : contains
    Wishlist ||--o{ WishlistItem : contains
    Coupon ||--o{ Order : applied_to
    Order ||--o{ OrderItem : contains
    Order ||--|| Payment : settled_by
```
