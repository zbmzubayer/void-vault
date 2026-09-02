import { Input } from "@base-ui/react";
import { IconKeyFilled, IconMailFilled, IconNote, IconUserFilled } from "@tabler/icons-react";

import { Field, FieldLabel } from "@/components/ui/field";

export default function TestPage() {
  return (
    <div>
      <h1 className="font-bold text-3xl underline">Test Page</h1>
      <div className="mx-auto max-w-sm">
        {/* <Demo /> */}
        {/* <DemoInput2 />
        <Demo3 /> */}
        <Demo5 />
        <Demo6 />
      </div>
    </div>
  );
}

function _Demo() {
  return (
    <fieldset className="flex flex-col gap-3">
      <div className="divide-y">
        <Field className="flex flex-row items-center gap-4 rounded-t-2xl border-x border-t px-3 py-2 -outline-offset-1 focus-within:outline-1 focus-within:outline-primary/30">
          <span>
            <IconMailFilled className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" placeholder="Enter your email" className="outline-none" />
          </div>
        </Field>
        <Field className="flex flex-row items-center gap-4 border-x px-3 py-2 -outline-offset-1 focus-within:outline-1 focus-within:outline-primary/30">
          <span>
            <IconUserFilled className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Username</FieldLabel>
            <Input type="text" placeholder="Enter your username" className="outline-none" />
          </div>
        </Field>
        <Field className="flex flex-row items-start gap-4 rounded-b-2xl border-x border-b px-3 py-2 -outline-offset-1 focus-within:outline-1 focus-within:outline-primary/30">
          <span>
            <IconKeyFilled />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Password</FieldLabel>
            <Input type="password" placeholder="Enter your password" className="outline-none" />
          </div>
        </Field>
      </div>
    </fieldset>
  );
}
function _DemoInput2() {
  return (
    <fieldset className="mt-5 flex flex-col gap-3">
      <div className="flex flex-col gap-2 rounded-2xl bg-accent p-2">
        <legend className="px-2 font-medium text-muted-foreground text-sm">Input with icons</legend>
        <Field className="flex flex-row items-center gap-4 rounded-xl border px-3 py-2 -outline-offset-1 focus-within:outline-1 focus-within:outline-primary/30">
          <span>
            <IconMailFilled className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" placeholder="Enter your email" className="outline-none" />
          </div>
        </Field>
        <Field className="flex flex-row items-center gap-4 rounded-xl border px-3 py-2 -outline-offset-1 focus-within:outline-1 focus-within:outline-primary/30">
          <span>
            <IconUserFilled className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Username</FieldLabel>
            <Input type="text" placeholder="Enter your username" className="outline-none" />
          </div>
        </Field>
        <Field className="flex flex-row items-start gap-4 rounded-xl border px-3 py-2 -outline-offset-1 focus-within:outline-1 focus-within:outline-primary/30">
          <span>
            <IconKeyFilled />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Password</FieldLabel>
            <Input type="password" placeholder="Enter your password" className="outline-none" />
          </div>
        </Field>
      </div>
      <Field className="flex flex-row items-start gap-4 rounded-2xl border px-3 py-2 focus-within:border-primary">
        <span>
          <IconNote />
        </span>
        <div className="flex w-full flex-col gap-1">
          <FieldLabel>Note</FieldLabel>
          <textarea placeholder="Enter your note" className="w-full" />
        </div>
      </Field>
    </fieldset>
  );

  function _Demo3() {
    return (
      <fieldset className="flex flex-col gap-3">
        {/* Container holds the outer rounded border & handles the active focus state */}
        <div className="group/container relative flex flex-col rounded-2xl border border-border focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
          {/* Field 1 */}
          <Field className="flex flex-row items-center gap-4 px-3 py-2">
            <span>
              <IconMailFilled className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <FieldLabel>Email</FieldLabel>
              <Input type="email" placeholder="Enter your email" className="outline-none" />
            </div>
          </Field>

          {/* Field 2 - Divider rendered via before: */}
          <Field className="relative flex flex-row items-center gap-4 px-3 py-2 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border group-focus-within/container:before:bg-transparent">
            <span>
              <IconUserFilled className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <FieldLabel>Username</FieldLabel>
              <Input type="text" placeholder="Enter your username" className="outline-none" />
            </div>
          </Field>

          {/* Field 3 - Divider rendered via before: */}
          <Field className="relative flex flex-row items-start gap-4 px-3 py-2 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border group-focus-within/container:before:bg-transparent">
            <span>
              <IconKeyFilled />
            </span>
            <div className="flex flex-col gap-1">
              <FieldLabel>Password</FieldLabel>
              <Input type="password" placeholder="Enter your password" className="outline-none" />
            </div>
          </Field>
        </div>
      </fieldset>
    );
  }
}

function _Demo3() {
  return (
    <fieldset className="flex flex-col gap-3">
      {/* Container holds the outer rounded border & handles the active focus state */}
      <div className="group/container relative flex flex-col rounded-2xl border border-border focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
        {/* Field 1 */}
        <Field className="flex flex-row items-center gap-4 px-3 py-2">
          <span>
            <IconMailFilled className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" placeholder="Enter your email" className="outline-none" />
          </div>
        </Field>

        {/* Field 2 - Divider rendered via before: */}
        <Field className="relative flex flex-row items-center gap-4 px-3 py-2 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border group-focus-within/container:before:bg-transparent">
          <span>
            <IconUserFilled className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Username</FieldLabel>
            <Input type="text" placeholder="Enter your username" className="outline-none" />
          </div>
        </Field>

        {/* Field 3 - Divider rendered via before: */}
        <Field className="relative flex flex-row items-start gap-4 px-3 py-2 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border group-focus-within/container:before:bg-transparent">
          <span>
            <IconKeyFilled />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Password</FieldLabel>
            <Input type="password" placeholder="Enter your password" className="outline-none" />
          </div>
        </Field>
      </div>
    </fieldset>
  );
}

function _Demo4() {
  return (
    <fieldset className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border">
        <Field className="flex flex-row items-center gap-4 px-3 py-2 focus-within:bg-muted/30 focus-within:ring-1 focus-within:ring-primary/30 focus-within:ring-inset">
          <span>
            <IconMailFilled className="size-6" />
          </span>

          <div className="flex flex-1 flex-col gap-1">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" placeholder="Enter your email" className="outline-none" />
          </div>
        </Field>

        <Field className="flex flex-row items-center gap-4 border-t px-3 py-2 focus-within:bg-muted/30 focus-within:ring-1 focus-within:ring-primary/30 focus-within:ring-inset">
          <span>
            <IconUserFilled className="size-6" />
          </span>

          <div className="flex flex-1 flex-col gap-1">
            <FieldLabel>Username</FieldLabel>
            <Input type="text" placeholder="Enter your username" className="outline-none" />
          </div>
        </Field>

        <Field className="flex flex-row items-start gap-4 border-t px-3 py-2 focus-within:bg-muted/30 focus-within:ring-1 focus-within:ring-primary/30 focus-within:ring-inset">
          <span>
            <IconKeyFilled />
          </span>

          <div className="flex flex-1 flex-col gap-1">
            <FieldLabel>Password</FieldLabel>
            <Input type="password" placeholder="Enter your password" className="outline-none" />
          </div>
        </Field>
      </div>
    </fieldset>
  );
}

function Demo5() {
  return (
    <fieldset className="flex flex-col gap-3 text-sm">
      <div className="rounded-2xl border border-border bg-background">
        {/* Field 1 (Top rounded corners) */}
        <Field className="relative flex flex-row items-center gap-4 rounded-t-2xl px-3 py-2 transition-all focus-within:z-10 focus-within:ring-1 focus-within:ring-primary">
          <span>
            <IconMailFilled className="size-6 text-muted-foreground" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" placeholder="Enter your email" className="outline-none" />
          </div>
        </Field>

        {/* Field 2 (Divider line via ::before, hidden when focused or sibling focused) */}
        <Field className="relative flex flex-row items-center gap-4 px-3 py-2 transition-all before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border focus-within:z-10 focus-within:ring-1 focus-within:ring-primary focus-within:before:opacity-0 [&:has(+_:focus-within)]:before:opacity-0">
          <span>
            <IconUserFilled className="size-6 text-muted-foreground" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Username</FieldLabel>
            <Input type="text" placeholder="Enter your username" className="outline-none" />
          </div>
        </Field>

        {/* Field 3 (Bottom rounded corners) */}
        <Field className="relative flex flex-row items-start gap-4 rounded-b-2xl px-3 py-2 transition-all before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border focus-within:z-10 focus-within:ring-1 focus-within:ring-primary focus-within:before:opacity-0 [&:has(+_:focus-within)]:before:opacity-0">
          <span>
            <IconKeyFilled className="text-muted-foreground" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Password</FieldLabel>
            <Input type="password" placeholder="Enter your password" className="outline-none" />
          </div>
        </Field>
      </div>
    </fieldset>
  );
}

function Demo6() {
  return (
    <fieldset className="flex flex-col gap-3">
      <div className="flex flex-col -space-y-px">
        {/* Top Field */}
        <Field className="relative z-0 flex flex-row items-center gap-4 rounded-t-2xl border px-3 py-2 focus-within:z-10 focus-within:ring-1 focus-within:ring-primary/30">
          <span>
            <IconMailFilled className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" placeholder="Enter your email" className="outline-none" />
          </div>
        </Field>

        {/* Middle Field */}
        <Field className="relative z-0 flex flex-row items-center gap-4 border px-3 py-2 focus-within:z-10 focus-within:ring-1 focus-within:ring-primary/30">
          <span>
            <IconUserFilled className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Username</FieldLabel>
            <Input type="text" placeholder="Enter your username" className="outline-none" />
          </div>
        </Field>

        {/* Bottom Field */}
        <Field className="relative z-0 flex flex-row items-start gap-4 rounded-b-2xl border px-3 py-2 focus-within:z-10 focus-within:ring-1 focus-within:ring-primary/30">
          <span>
            <IconKeyFilled />
          </span>
          <div className="flex flex-col gap-1">
            <FieldLabel>Password</FieldLabel>
            <Input type="password" placeholder="Enter your password" className="outline-none" />
          </div>
        </Field>
      </div>
    </fieldset>
  );
}
