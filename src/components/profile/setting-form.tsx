"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, EyeOff, Lock, LogOut, Mail, UserX } from "lucide-react";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { Input, type InputProps } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/toggle";
import { Tab, Tabs } from "@/components/ui/tabs";
import { PROFILE_SAVED_EVENT } from "@/components/profile/profile-saved-toast";
import {
  NOTIFICATION_GROUPS,
  type NotificationGroupId,
} from "@/lib/notifications/groups";
import { updateNotificationSettings } from "@/app/notifications/actions";
import {
  deactivateAccount,
  updatePassword,
  type SaveState,
} from "@/app/profile/me/action";

type Section = "password" | "notifications" | "deactivate";

type SettingFormProps = {
  mode?: "modal" | "page";
  email: string;
  enabledGroups: NotificationGroupId[];
};

const FORM_ID = "setting-form";

const DEACTIVATE_STEPS = [
  {
    icon: EyeOff,
    text: "Your profile, posts, and pets will be hidden from other members.",
  },
  {
    icon: LogOut,
    text: "You will be logged out and will not be able to access your account.",
  },
  {
    icon: Mail,
    text: "Changed your mind? Contact us to reactivate your account",
  },
];

function PasswordInput(props: InputProps) {
  const [show, setShow] = useState(false);

  return (
    <span className="relative block">
      <Input {...props} type={show ? "text" : "password"} className="pr-16" />
      <button
        type="button"
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        onClick={() => setShow(!show)}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1.5 text-[13px] font-semibold text-olive-dark focus-visible:shadow-focus focus-visible:outline-none"
      >
        {show ? "Hide" : "Show"}
      </button>
    </span>
  );
}

export default function SettingForm({
  mode = "modal",
  email,
  enabledGroups,
}: SettingFormProps) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("password");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deactivateError, setDeactivateError] = useState("");
  // Which notification switches are ON. Kept here (not inside the tab) so the
  // choice is not lost when the member moves to another tab and back.
  const [enabled, setEnabled] = useState<NotificationGroupId[]>(enabledGroups);

  // New + confirm password, so we can show a mismatch right under the field.
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmTouched, setConfirmTouched] = useState(false);
  // Wait until the member leaves the field or types enough, so it doesn't
  // turn red while they are still typing.
  const passwordsMismatch =
    confirmPassword !== "" &&
    confirmPassword !== newPassword &&
    (confirmTouched || confirmPassword.length >= newPassword.length);

  function close() {
    if (mode === "page") {
      router.push("/profile/me");
    } else {
      router.back();
    }
  }

  async function saveAndClose(previous: SaveState, form: FormData) {
    const result = await updatePassword(previous, form);
    if (result.saved) close();
    return result;
  }

  const [state, formAction, pending] = useActionState<SaveState, FormData>(
    saveAndClose,
    { error: "", saved: false },
  );

  async function saveNotificationsAndClose(
    previous: SaveState,
    form: FormData,
  ) {
    const result = await updateNotificationSettings(previous, form);
    if (result.saved) {
      // The toast lives in the profile layout, so it stays after the modal closes.
      window.dispatchEvent(
        new CustomEvent(PROFILE_SAVED_EVENT, {
          detail: "Notification settings saved.",
        }),
      );
      close();
    }
    return result;
  }

  const [notifyState, notifyAction, notifyPending] = useActionState<
    SaveState,
    FormData
  >(saveNotificationsAndClose, { error: "", saved: false });

  function toggleGroup(id: NotificationGroupId, checked: boolean) {
    setEnabled((current) => {
      const others = current.filter((item) => item !== id);
      return checked ? [...others, id] : others;
    });
  }

  async function confirmDeactivation() {
    const result = await deactivateAccount();
    if (!result.saved) {
      setDeactivateError(result.error);
      setConfirmOpen(false);
      return;
    }
    router.push("/login");
    router.refresh();
  }

  const tabs = (
    <div className="flex w-0 min-w-full">
      <Tabs className="mb-6">
        <Tab
          label="Password"
          icon={<Lock size={16} aria-hidden="true" />}
          selected={section === "password"}
          onClick={() => setSection("password")}
        />
        <Tab
          label="Notifications"
          icon={<Bell size={16} aria-hidden="true" />}
          selected={section === "notifications"}
          onClick={() => setSection("notifications")}
        />
        <Tab
          label="Deactivate account"
          icon={<UserX size={16} aria-hidden="true" />}
          selected={section === "deactivate"}
          onClick={() => setSection("deactivate")}
        />
      </Tabs>
    </div>
  );

  const passwordForm = (
    <form
      id={FORM_ID}
      action={formAction}
      onSubmit={(event) => {
        // Don't send the form when the passwords don't match.
        if (newPassword !== confirmPassword) {
          event.preventDefault();
          setConfirmTouched(true);
        }
      }}
      className="flex flex-col gap-5"
    >
      {/* Read-only*/}
      <Field
        id="email"
        label="Email address"
        hint="This is the email address you use to sign in. Contact support if you need to change it."
      >
        <Input
          id="email"
          type="email"
          value={email}
          readOnly
          className="cursor-default bg-cream! text-muted! focus:border-line! focus:shadow-none!"
        />
      </Field>

      <Field id="currentPassword" label="Current password" required>
        <PasswordInput
          id="currentPassword"
          name="currentPassword"
          autoComplete="current-password"
          required
        />
      </Field>
      <Field
        id="newPassword"
        label="New password"
        hint="At least 8 characters."
        required
      >
        <PasswordInput
          id="newPassword"
          name="newPassword"
          autoComplete="new-password"
          minLength={8}
          required
          value={newPassword}
          onValueChange={setNewPassword}
        />
      </Field>
      <Field
        id="confirmPassword"
        label="Confirm new password"
        error={passwordsMismatch ? "The new passwords don't match." : undefined}
        required
      >
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          minLength={8}
          required
          value={confirmPassword}
          onValueChange={setConfirmPassword}
          onBlur={() => setConfirmTouched(true)}
          error={passwordsMismatch}
        />
      </Field>

      {state.error && (
        <p role="alert" className="text-sm text-coral">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          Save changes
        </Button>
      </div>
    </form>
  );

  const notificationsForm = (
    <form action={notifyAction} className="flex flex-col gap-5">
      <p className="text-sm text-muted">
        Choose which notifications appear in the bell. Account notices, such as
        ID verification results and removed content, are always sent.
      </p>

      {/* The Switch has no "name", so each ON switch sends a hidden input below. */}
      <div className="divide-y divide-line">
        {NOTIFICATION_GROUPS.map((group) => (
          <Switch
            key={group.id}
            label={group.label}
            hint={group.hint}
            defaultChecked={enabled.includes(group.id)}
            onChange={(checked) => toggleGroup(group.id, checked)}
          />
        ))}
      </div>
      {enabled.map((id) => (
        <input key={id} type="hidden" name="groups" value={id} />
      ))}

      {notifyState.error && (
        <p role="alert" className="text-sm text-coral">
          {notifyState.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" loading={notifyPending}>
          Save changes
        </Button>
      </div>
    </form>
  );

  const deactivateSection = (
    <div className="flex flex-col gap-5">
      <h3 className="mb-3 text-sm font-semibold text-brown">
        When you deactivate
      </h3>
      <ul className="flex flex-col gap-3">
        {DEACTIVATE_STEPS.map(({ icon: Icon, text }) => (
          <li
            key={text}
            className="flex items-start gap-3 text-sm text-brown-2"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-brown-2">
              <Icon size={16} aria-hidden="true" />
            </span>
            <span className="pt-1.5">{text}</span>
          </li>
        ))}
      </ul>

      {deactivateError && (
        <p role="alert" className="text-sm text-coral">
          {deactivateError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={close}>
          Keep my account
        </Button>
        <Button
          type="button"
          variant="danger"
          onClick={() => setConfirmOpen(true)}
        >
          Deactivate account
        </Button>
      </div>
    </div>
  );

  const content = (
    <div className="flex flex-col">
      {tabs}
      {section === "password" && passwordForm}
      {section === "notifications" && notificationsForm}
      {section === "deactivate" && deactivateSection}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmDeactivation}
        title="Deactivate your account?"
        description="This will hide your profile, posts and pets, and log you out."
        note="You can reactivate your account by contacting us."
        confirmLabel="Deactivate"
        tone="danger"
      />
    </div>
  );

  if (mode === "page") {
    return (
      <div className="mx-auto max-w-lg rounded-16 border border-line bg-white p-6">
        <p className="mb-2 text-xs font-semibold tracking-[0.06em] text-olive-dark uppercase">
          Account settings
        </p>
        <h1 className="mb-6 font-display text-2xl font-bold">
          Update your account
        </h1>
        {content}
      </div>
    );
  }

  return (
    <Modal
      open
      eyebrow="Account settings"
      title="Update your account"
      onClose={close}
    >
      {content}
    </Modal>
  );
}
