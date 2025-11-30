"use client";

import Image from "next/image";
import Link from "next/link";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Equipment, Person, Picture } from "../../types";

const PersonInfo = ({ person }: { person: Person }) => (
  <div className="flex items-center space-x-4 mb-4">
    <Avatar>
      <AvatarImage src={person.avatar} alt={person.name} />
      <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
    </Avatar>
    <div>
      <Link
        href={`mailto:${person.email}`}
        className="font-medium hover:underline"
        title={person.description}
      >
        {person.name}
      </Link>
    </div>
  </div>
);

const EquipmentList = ({ equipment }: { equipment: Equipment[] }) => {
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
    {}
  );

  const toggleExpand = (itemId: string) => {
    setExpandedItems((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  return (
    <div className="space-y-4">
      {equipment.map((item, index) => (
        <div key={index} className="border rounded-lg p-4">
          {item.items.map((equip, idx) => {
            const itemId = `${item.type}-${equip.name}-${idx}`;
            return (
              <div key={idx} className="mb-2 last:mb-0">
                <button
                  onClick={() => toggleExpand(itemId)}
                  className="flex justify-between items-center w-full text-left font-medium p-2 hover:bg-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                  aria-expanded={expandedItems[itemId]}
                >
                  <span>{`${item.type} - ${equip.name}`}</span>
                  {expandedItems[itemId] ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </button>
                {expandedItems[itemId] && (
                  <div className="mt-2 border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-muted">
                          <th className="px-4 py-2 text-left">Vendor</th>
                          <th className="px-4 py-2 text-left">Price</th>
                          <th className="px-4 py-2"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {equip.vendors.map((vendor, vidx) => (
                          <tr key={vidx} className="border-t">
                            <td className="px-4 py-2">{vendor.name}</td>
                            <td className="px-4 py-2">${vendor.price}</td>
                            <td className="px-4 py-2 text-right">
                              <Button size="sm">Order</Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export function PictureFeed() {
  const [pictures, setPictures] = useState<null | Picture[]>(null);

  useEffect(() => {
    async function fetchPictures() {
      let data = await fetch("http://localhost:3929/pictures/all");
      const fetchedPictures = await data.json();
      setPictures(fetchedPictures);
    }
    fetchPictures();
  }, []);

  return (
    <ScrollArea className="max-w-lg mx-auto p-4">
      <div className="space-y-8">
        {!pictures ? (
          <div>Loading...</div>
        ) : (
          pictures.map((picture) => (
            <Card key={picture.id} className="overflow-hidden">
              <CardHeader className="p-0">
                <Image
                  src={picture.src}
                  alt={picture.description}
                  width={400}
                  height={400}
                  className="w-full h-auto object-contain"
                />
              </CardHeader>
              <CardContent className="p-4">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-sm text-muted-foreground">
                    Taken: {picture.dateTaken}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Posted: {picture.datePosted}
                  </div>
                </div>
                <p className="text-sm mb-4">{picture.description}</p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">${picture.price}</span>
                  <Button>Order Now</Button>
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Tabs defaultValue="photographer" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="photographer">Photographer</TabsTrigger>
                    <TabsTrigger value="editors">Editors</TabsTrigger>
                    <TabsTrigger value="equipment">Equipment</TabsTrigger>
                  </TabsList>
                  <TabsContent value="photographer">
                    <PersonInfo person={picture.photographer} />
                  </TabsContent>
                  <TabsContent value="editors">
                    {picture.editors.length > 0 ? (
                      picture.editors.map((editor, index) => (
                        <PersonInfo key={index} person={editor} />
                      ))
                    ) : (
                      <p>No editors for this picture.</p>
                    )}
                  </TabsContent>
                  <TabsContent value="equipment">
                    <EquipmentList equipment={picture.equipment} />
                  </TabsContent>
                </Tabs>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </ScrollArea>
  );
}
