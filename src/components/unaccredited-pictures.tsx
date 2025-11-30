"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { getUnaccreditedPictures } from "@/lib/db";
import { X } from "lucide-react";

export function SlidingNotification({
  isVisible,
  setVisibleFalse,
  headerText,
  bodyText,
}: {
  isVisible: boolean;
  setVisibleFalse: () => void;
  headerText: string;
  bodyText: string;
}) {
  return (
    <div
      className={`fixed top-4 right-4 w-64 p-4 bg-white text-gray-800 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out ${
        isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-lg">{headerText}</h3>
          <p className="text-sm">{bodyText}</p>
        </div>
        <button
          onClick={() => setVisibleFalse()}
          className="text-gray-500 hover:text-gray-700"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}

export function UnaccreditedPictures() {
  const [pictures, setPictures] = useState<{ picture_id: string }[]>([]);
  const [msg, setMsg] = useState("");
  const [justCopiedId, setJustCopiedId] = useState(false);

  useEffect(() => {
    getUnaccreditedPictures().then((x) => {
      if ("message" in x) {
        setMsg(x.message);
      } else {
        setPictures(x.pictures);
      }
    });
  }, []);

  const copyPictureId = (id: string) => {
    setJustCopiedId(true);
    setTimeout(() => setJustCopiedId(false), 1000);
    navigator.clipboard
      .writeText(id)
      .then(() => {
        // alert("Picture ID copied to clipboard!");
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
      });
  };

  return (
    <>
      <SlidingNotification
        isVisible={justCopiedId}
        setVisibleFalse={() => setJustCopiedId(false)}
        headerText=""
        bodyText="Successfully copied picture id!"
      />
      <Card>
        {msg.length > 0 ? (
          <CardHeader>
            <CardTitle>{msg}</CardTitle>
          </CardHeader>
        ) : (
          <>
            <CardHeader>
              <CardTitle>Unaccredited Pictures</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Picture ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pictures.map((picture) => (
                    <TableRow key={picture.picture_id}>
                      <TableCell>
                        <div className="flex justify-start items-center">
                          <div className="p-4">{picture.picture_id}</div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyPictureId(picture.picture_id)}
                            aria-label={`Copy picture ID ${picture.picture_id}`}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </>
        )}
      </Card>
    </>
  );
}
