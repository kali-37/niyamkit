# 3. Every value ends, and says how sure it is

Accepted, December 2026.

**Context.** The usual way for a tax calculator to be wrong is to go on using last year's rates. The
second way is to hide that a point is open.

**Decision.** Every value has a last day. Every value has a status and a citation. If the status is
`disputed`, the other values are listed too, and the result shows what they would give. A period in
which the law changed gives an error. A new fiscal year starts with a gap for every value and no copy
of last year's number.

**Consequences.** Each July someone has to look at each value, or the calculator stops. We prefer that
to a wrong number.
